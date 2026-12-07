from sqlmodel import Session, select
from fastapi import HTTPException, UploadFile
from fastapi.responses import FileResponse
from uuid import uuid4
from datetime import datetime, timezone
from time import monotonic
from threading import Lock

import cv2
import numpy as np
import shutil
import base64

from app.modules.dilution.models import Dilution

from app.modules.dilution.schemas import (
    DilutionResponse,
    ManualRequest,
    SemiAutomaticRequest,
    SemiAutomaticResponse,
    AutomaticRequest
)

from app.modules.dilution.constants import (
    PASTA_PROCESSADAS,
    METODOS_PERMITIDOS,
    IMAGENS_POR_METODO,
    COR_REFORCO
)

from app.modules.image.models import Image
from app.modules.image.constants import PASTA_IMAGENS

from app.modules.dilution.algorithms.enhancement import log, fol
from app.modules.dilution.algorithms.seed import semente
from app.modules.dilution.algorithms.preprocessing import (
    remover_ruido,
    filtrar_pontos_ruido
)

from app.modules.dilution.algorithms.segmentation import (
    segmentar_solda,
    segmentar_solda_semiautomatica
)

from app.modules.dilution.algorithms.line import encontrar_linha

from app.modules.dilution.algorithms.calculation import (
    calculo_da_taxa,
    calculo_das_areas
)


PROCESSAMENTOS_TEMPORARIOS = {}

TEMPO_EXPIRACAO = 30 * 60

LOCK_PROCESSAMENTOS = Lock()

COR_PONTO_POSITIVO = (0, 0, 255)
COR_PONTO_NEGATIVO = (255, 0, 0)



def calculo_manual(
    session: Session,
    dados: ManualRequest,
    imagem_desenhada: UploadFile,
    imagem_areas: UploadFile,
    user_id: int,
    atualizar: bool = False
) -> DilutionResponse:

    # Verificação da imagem original
    consulta = select(Image).where(
        Image.id == dados.image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    # Verificação de análise existente
    consulta = select(Dilution).where(
        Dilution.image_id == dados.image_id,
        Dilution.metodo == "manual"
    )

    analise = session.exec(consulta).first()

    if analise is not None and not atualizar:
        raise HTTPException(
            status_code=409,
            detail="Esta imagem já possui uma análise por este método."
        )

    if analise is None and atualizar:
        raise HTTPException(
            status_code=404,
            detail="Análise não encontrada."
        )

    # Leitura da imagem desenhada
    tamanho_maximo = 10 * 1024 * 1024

    conteudo = imagem_desenhada.file.read(tamanho_maximo + 1)

    # Verificação do tamanho
    if len(conteudo) > tamanho_maximo:
        raise HTTPException(
            status_code=413,
            detail="A imagem excede o tamanho máximo de 10 MB."
        )

    # Verificação do conteúdo
    if not conteudo:
        raise HTTPException(
            status_code=400,
            detail="A imagem enviada está vazia."
        )

    # Conversão da imagem para NumPy
    buffer = np.frombuffer(conteudo, dtype=np.uint8)

    try:
        img_desenho = cv2.imdecode(buffer, cv2.IMREAD_COLOR)

    except cv2.error as erro:
        raise HTTPException(
            status_code=400,
            detail="Imagem inválida."
        ) from erro

    if img_desenho is None:
        raise HTTPException(
            status_code=400,
            detail="Não foi possível carregar a imagem desenhada."
        )

    # Leitura da imagem das áreas coloridas
    conteudo_areas = imagem_areas.file.read(tamanho_maximo + 1)

    # Verificação do tamanho
    if len(conteudo_areas) > tamanho_maximo:
        raise HTTPException(
            status_code=413,
            detail="A imagem das áreas excede o tamanho máximo de 10 MB."
        )

    # Verificação do conteúdo
    if not conteudo_areas:
        raise HTTPException(
            status_code=400,
            detail="A imagem das áreas está vazia."
        )

    # Conversão da imagem para NumPy
    buffer_areas = np.frombuffer(
        conteudo_areas,
        dtype=np.uint8
    )

    try:
        img_areas = cv2.imdecode(
            buffer_areas,
            cv2.IMREAD_COLOR
        )

    except cv2.error as erro:
        raise HTTPException(
            status_code=400,
            detail="Imagem das áreas inválida."
        ) from erro

    if img_areas is None:
        raise HTTPException(
            status_code=400,
            detail="Não foi possível carregar a imagem das áreas."
        )

    # Verificação das dimensões
    if img_areas.shape[:2] != img_desenho.shape[:2]:
        raise HTTPException(
            status_code=400,
            detail="As imagens enviadas possuem dimensões diferentes."
        )

    # Áreas informadas pelo usuário
    area_cima = dados.area_cima
    area_baixo = dados.area_baixo

    try:
        # Cálculo da taxa
        taxa = calculo_da_taxa(area_cima, area_baixo)

    except ValueError as erro:
        raise HTTPException(
            status_code=400,
            detail=str(erro)
        )

    # Recorte da imagem das áreas para padronizar a visualização
    caminho = (
        PASTA_IMAGENS
        / str(user_id)
        / imagem.nome_arquivo
    )

    img_original = cv2.imread(
        str(caminho),
        cv2.IMREAD_GRAYSCALE
    )

    img_areas_recortada = img_areas.copy()

    if img_original is not None:

        try:
            _, _, linha_ruido = remover_ruido(img_original)

            # Ajuste da coordenada para a resolução da imagem manual
            altura_original = img_original.shape[0]
            altura_manual = img_areas.shape[0]

            linha_corte = round(
                linha_ruido * altura_manual / altura_original
            )

            if 0 < linha_corte < altura_manual:
                img_areas_recortada = img_areas[:linha_corte, :].copy()

        except (ValueError, cv2.error):
            pass

    # Imagens que serão armazenadas
    imagens = {
        "01_desenho_manual.png": img_desenho,
        "02_areas.png": img_areas_recortada
    }

    # Criação do registro da análise
    if atualizar:

        nova_diluicao = analise

        nova_diluicao.area_cima = area_cima
        nova_diluicao.area_baixo = area_baixo
        nova_diluicao.taxa = taxa
        nova_diluicao.data_analise = datetime.now(timezone.utc)

    else:

        nova_diluicao = Dilution(
            image_id=dados.image_id,
            metodo="manual",
            area_cima=area_cima,
            area_baixo=area_baixo,
            taxa=taxa
        )

    # Caminho da imagem processada
    pasta = (
        PASTA_PROCESSADAS
        / str(user_id)
        / str(dados.image_id)
        / "manual"
    )

    pasta_temporaria = pasta.with_name(
        f"{pasta.name}_{uuid4().hex}.tmp"
    )

    backup_criado = False
    salvamento_iniciado = False

    try:

        # Preservação das imagens anteriores
        if pasta.exists():
            pasta.rename(pasta_temporaria)
            backup_criado = True

        # Armazenamento das novas imagens
        salvamento_iniciado = True

        salvar_imagens_processadas(
            user_id,
            dados.image_id,
            nova_diluicao.metodo,
            imagens
        )

        # Criação ou atualização no banco
        session.add(nova_diluicao)
        session.commit()

    except Exception as erro:

        session.rollback()

        # Remoção das novas imagens
        if salvamento_iniciado and pasta.exists():
            shutil.rmtree(pasta)

        # Recuperação das imagens anteriores
        if backup_criado:
            pasta_temporaria.rename(pasta)

        if isinstance(erro, HTTPException):
            raise

        raise HTTPException(
            status_code=500,
            detail="Erro ao salvar a análise."
        ) from erro

    # Exclusão das imagens antigas após o sucesso
    if backup_criado:
        shutil.rmtree(pasta_temporaria, ignore_errors=True)

    session.refresh(nova_diluicao)

    return DilutionResponse.model_validate(nova_diluicao)



def limpar_processamentos_temporarios() -> None:

    agora = monotonic()

    expirados = [
        chave
        for chave, processamento in PROCESSAMENTOS_TEMPORARIOS.items()
        if agora - processamento["tempo_criacao"] >= TEMPO_EXPIRACAO
    ]

    for chave in expirados:
        del PROCESSAMENTOS_TEMPORARIOS[chave]



def imagem_para_base64(imagem: np.ndarray) -> str:

    sucesso, buffer = cv2.imencode(".png", imagem)

    if not sucesso:
        raise HTTPException(
            status_code=500,
            detail="Erro ao codificar a imagem."
        )

    imagem_base64 = base64.b64encode(
        buffer.tobytes()
    ).decode("utf-8")

    return f"data:image/png;base64,{imagem_base64}"



def calculo_semiautomatico(
    session: Session,
    dados: SemiAutomaticRequest,
    user_id: int,
    atualizar: bool = False
) -> DilutionResponse | SemiAutomaticResponse:

    # Verificação da imagem
    consulta = select(Image).where(
        Image.id == dados.image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    # Verificação de análise existente
    consulta = select(Dilution).where(
        Dilution.image_id == dados.image_id,
        Dilution.metodo == "semiautomatico"
    )

    analise = session.exec(consulta).first()

    if analise is not None and not atualizar:
        raise HTTPException(
            status_code=409,
            detail="Esta imagem já possui uma análise por este método."
        )

    if analise is None and atualizar:
        raise HTTPException(
            status_code=404,
            detail="Análise não encontrada."
        )

    # Identificação do processamento temporário
    chave = (user_id, dados.image_id)

    # Limpeza dos processamentos expirados
    with LOCK_PROCESSAMENTOS:
        limpar_processamentos_temporarios()

    # ==============================================
    # PRIMEIRA ETAPA: PROCESSAMENTO SEM CONFIRMAÇÃO
    # ==============================================

    if not dados.confirmar:

        # Carregamento da imagem já redimensionada
        caminho = (
            PASTA_IMAGENS
            / str(user_id)
            / imagem.nome_arquivo
        )

        img = cv2.imread(
            str(caminho),
            cv2.IMREAD_GRAYSCALE
        )

        if img is None:
            raise HTTPException(
                status_code=404,
                detail="Não foi possível carregar a imagem."
            )

        # Coordenadas escolhidas pelo usuário
        pontos = [
            [ponto.x, ponto.y]
            for ponto in dados.pontos
        ]

        labels = [
            ponto.label
            for ponto in dados.pontos
        ]

        try:

            # Validação das coordenadas
            altura, largura = img.shape[:2]

            for x, y in pontos:

                if not (0 <= x < largura and 0 <= y < altura):
                    raise ValueError(
                        "Ponto fora dos limites da imagem."
                    )

            # Remoção de ruído
            img_sem_ruido, img_crop, linha_ruido = (
                remover_ruido(img)
            )

            # Filtragem dos pontos localizados na região de ruído
            pontos, labels = filtrar_pontos_ruido(
                pontos,
                labels,
                linha_ruido
            )

            # Transformação Log
            img_log = log(
                linha_ruido,
                img_sem_ruido
            )

            # Visualização dos pontos escolhidos
            img_semente = cv2.cvtColor(
                img_crop.copy(),
                cv2.COLOR_GRAY2BGR
            )

            for (x, y), label in zip(pontos, labels):

                cor = (
                    COR_PONTO_POSITIVO
                    if label == 1
                    else COR_PONTO_NEGATIVO
                )

                cv2.circle(
                    img_semente,
                    (x, y),
                    5,
                    cor,
                    -1
                )

            # Segmentação semiautomática
            mask = segmentar_solda_semiautomatica(
                pontos,
                labels,
                img_log
            )

            # Visualização da segmentação
            img_segmentacao = cv2.cvtColor(
                img_crop,
                cv2.COLOR_GRAY2BGR
            )

            img_segmentacao[mask == 255] = COR_REFORCO

            # Identificação da reta
            ponto_esq, ponto_dir, img_linha = encontrar_linha(
                img_crop,
                mask
            )

            # Cálculo das áreas
            area_cima, area_baixo, _, overlay = calculo_das_areas(
                img_crop,
                mask,
                ponto_esq,
                ponto_dir
            )

            # Cálculo da taxa
            taxa = calculo_da_taxa(
                area_cima,
                area_baixo
            )

        except ValueError as erro:

            raise HTTPException(
                status_code=400,
                detail=str(erro)
            ) from erro

        # Imagens produzidas pelo processamento
        imagens = {
            "02_semente.png": img_semente,
            "03_segmentacao.png": img_segmentacao,
            "04_linha.png": img_linha,
            "05_areas.png": overlay
        }

        # Conversão das imagens para o frontend
        imagens_base64 = {
            nome: imagem_para_base64(img)
            for nome, img in imagens.items()
        }

        # Identificador do processamento
        processamento_id = uuid4()

        # Armazenamento temporário
        with LOCK_PROCESSAMENTOS:

            PROCESSAMENTOS_TEMPORARIOS[chave] = {
                "processamento_id": processamento_id,
                "tempo_criacao": monotonic(),
                "atualizar": atualizar,
                "area_cima": area_cima,
                "area_baixo": area_baixo,
                "taxa": taxa,
                "imagens": imagens
            }

        # Retorno sem salvar no banco
        return SemiAutomaticResponse(
            processamento_id=processamento_id,
            image_id=dados.image_id,
            area_cima=area_cima,
            area_baixo=area_baixo,
            taxa=taxa,
            imagens=imagens_base64
        )

    # ==============================================
    # SEGUNDA ETAPA: CONFIRMAÇÃO DO PROCESSAMENTO
    # ==============================================

    with LOCK_PROCESSAMENTOS:

        limpar_processamentos_temporarios()

        # Recuperação dos resultados temporários
        processamento = PROCESSAMENTOS_TEMPORARIOS.get(
            chave
        )

        if processamento is None:
            raise HTTPException(
                status_code=404,
                detail="Processamento não encontrado ou expirado."
            )

        if processamento["processamento_id"] != dados.processamento_id:
            raise HTTPException(
                status_code=409,
                detail="Este processamento não está mais disponível."
            )

        if processamento["atualizar"] != atualizar:
            raise HTTPException(
                status_code=409,
                detail="Tipo de operação incompatível."
            )

        # Recuperação dos resultados
        area_cima = processamento["area_cima"]
        area_baixo = processamento["area_baixo"]
        taxa = processamento["taxa"]
        imagens = processamento["imagens"]

        # Criação ou atualização da análise
        if atualizar:

            nova_diluicao = analise

            nova_diluicao.area_cima = area_cima
            nova_diluicao.area_baixo = area_baixo
            nova_diluicao.taxa = taxa

            nova_diluicao.data_analise = datetime.now(
                timezone.utc
            )

        else:

            nova_diluicao = Dilution(
                image_id=dados.image_id,
                metodo="semiautomatico",
                area_cima=area_cima,
                area_baixo=area_baixo,
                taxa=taxa
            )

        # Caminho das imagens processadas
        pasta = (
            PASTA_PROCESSADAS
            / str(user_id)
            / str(dados.image_id)
            / "semiautomatico"
        )

        pasta_temporaria = pasta.with_name(
            f"{pasta.name}_{uuid4().hex}.tmp"
        )

        backup_criado = False
        salvamento_iniciado = False

        try:

            # Preservação das imagens anteriores
            if pasta.exists():

                pasta.rename(pasta_temporaria)
                backup_criado = True

            # Armazenamento das novas imagens
            salvamento_iniciado = True

            salvar_imagens_processadas(
                user_id,
                dados.image_id,
                nova_diluicao.metodo,
                imagens
            )

            # Criação ou atualização no banco
            session.add(nova_diluicao)
            session.commit()

        except Exception as erro:

            session.rollback()

            # Remoção das novas imagens
            if salvamento_iniciado and pasta.exists():
                shutil.rmtree(pasta)

            # Recuperação das imagens anteriores
            if backup_criado:
                pasta_temporaria.rename(pasta)

            if isinstance(erro, HTTPException):
                raise

            raise HTTPException(
                status_code=500,
                detail="Erro ao salvar a análise."
            ) from erro

        # Exclusão das imagens antigas após o sucesso
        if backup_criado:

            shutil.rmtree(
                pasta_temporaria,
                ignore_errors=True
            )

        # Exclusão do processamento temporário
        del PROCESSAMENTOS_TEMPORARIOS[chave]

        session.refresh(nova_diluicao)

        return DilutionResponse.model_validate(
            nova_diluicao
        )



def calculo_automatico(
    session: Session,
    dados: AutomaticRequest,
    user_id: int,
    atualizar: bool = False
) -> DilutionResponse:

    # Verificação da imagem
    consulta = select(Image).where(
        Image.id == dados.image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    # Verificação de análise existente
    consulta = select(Dilution).where(
        Dilution.image_id == dados.image_id,
        Dilution.metodo == "automatico"
    )

    analise = session.exec(consulta).first()

    if analise is not None and not atualizar:
        raise HTTPException(
            status_code=409,
            detail="Esta imagem já possui uma análise por este método."
        )

    if analise is None and atualizar:
        raise HTTPException(
            status_code=404,
            detail="Análise não encontrada."
        )

    # Carregamento da imagem já redimensionada
    caminho = PASTA_IMAGENS / str(user_id) / imagem.nome_arquivo

    img = cv2.imread(str(caminho), cv2.IMREAD_GRAYSCALE)

    if img is None:
        raise HTTPException(
            status_code=404,
            detail="Não foi possível carregar a imagem."
        )

    try:

        # Remoção de ruído
        img_sem_ruido, img_crop, linha_ruido = remover_ruido(img)

        # Transformação Log
        img_log = log(linha_ruido, img_sem_ruido)

        # Transformação FoL
        img_fol = fol(img_crop)

        # Identificação automática da semente
        x, y, img_semente = semente(img_fol, img_crop)

        # Segmentação
        mask = segmentar_solda(x, y, img_log)

        # Visualização da segmentação
        img_segmentacao = cv2.cvtColor(
            img_crop,
            cv2.COLOR_GRAY2BGR
        )

        img_segmentacao[mask == 255] = COR_REFORCO

        # Identificação da reta
        ponto_esq, ponto_dir, img_linha = encontrar_linha(
            img_crop,
            mask
        )

        # Cálculo das áreas
        area_cima, area_baixo, _, overlay = calculo_das_areas(
            img_crop,
            mask,
            ponto_esq,
            ponto_dir
        )

        # Cálculo da taxa
        taxa = calculo_da_taxa(area_cima, area_baixo)

    except ValueError as erro:
        raise HTTPException(
            status_code=400,
            detail=str(erro)
        ) from erro

    # Imagens que serão armazenadas
    imagens = {
        "01_crop.png": img_crop,
        "02_semente.png": img_semente,
        "03_segmentacao.png": img_segmentacao,
        "04_linha.png": img_linha,
        "05_areas.png": overlay
    }

    # Criação ou atualização do registro da análise
    if atualizar:

        nova_diluicao = analise

        nova_diluicao.area_cima = area_cima
        nova_diluicao.area_baixo = area_baixo
        nova_diluicao.taxa = taxa
        nova_diluicao.data_analise = datetime.now(timezone.utc)

    else:

        nova_diluicao = Dilution(
            image_id=dados.image_id,
            metodo="automatico",
            area_cima=area_cima,
            area_baixo=area_baixo,
            taxa=taxa
        )

    # Caminho das imagens processadas
    pasta = (
        PASTA_PROCESSADAS
        / str(user_id)
        / str(dados.image_id)
        / "automatico"
    )

    pasta_temporaria = pasta.with_name(
        f"{pasta.name}_{uuid4().hex}.tmp"
    )

    backup_criado = False
    salvamento_iniciado = False

    try:

        # Preservação das imagens anteriores
        if pasta.exists():
            pasta.rename(pasta_temporaria)
            backup_criado = True

        # Armazenamento das novas imagens
        salvamento_iniciado = True

        salvar_imagens_processadas(
            user_id,
            dados.image_id,
            nova_diluicao.metodo,
            imagens
        )

        # Criação ou atualização no banco
        session.add(nova_diluicao)
        session.commit()

    except Exception as erro:

        session.rollback()

        # Remoção das novas imagens
        if salvamento_iniciado and pasta.exists():
            shutil.rmtree(pasta)

        # Recuperação das imagens anteriores
        if backup_criado:
            pasta_temporaria.rename(pasta)

        if isinstance(erro, HTTPException):
            raise

        raise HTTPException(
            status_code=500,
            detail="Erro ao salvar a análise."
        ) from erro

    # Exclusão das imagens antigas após o sucesso
    if backup_criado:
        shutil.rmtree(pasta_temporaria, ignore_errors=True)

    session.refresh(nova_diluicao)

    return DilutionResponse.model_validate(nova_diluicao)



def salvar_imagens_processadas(
        user_id: int,
        image_id: int,
        metodo: str,
        imagens: dict[str, np.ndarray]
    ) -> None:

    # Verificação do método
    if metodo not in METODOS_PERMITIDOS:
        raise HTTPException(
            status_code=400,
            detail="Método inválido."
        )

    # Verificação das imagens recebidas
    if set(imagens.keys()) != set(IMAGENS_POR_METODO[metodo]):
        raise HTTPException(
            status_code=400,
            detail="Imagens incompatíveis com o método."
        )

    # Criação da pasta
    pasta = (
        PASTA_PROCESSADAS
        / str(user_id)
        / str(image_id)
        / metodo
    )

    pasta.mkdir(parents=True, exist_ok=True)

    # Armazenamento das imagens
    for nome, imagem in imagens.items():

        caminho = pasta / nome

        if not cv2.imwrite(str(caminho), imagem):
            raise HTTPException(
                status_code=500,
                detail=f"Erro ao salvar a imagem {nome}."
            )



def listar_analises(
        session: Session,
        image_id: int,
        user_id: int
    ) -> list[DilutionResponse]:

    # Verificação da imagem
    consulta = select(Image).where(
        Image.id == image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    # Consulta das análises
    consulta = select(Dilution).where(
        Dilution.image_id == image_id
    ).order_by(Dilution.data_analise.desc())

    analises = session.exec(consulta).all()

    return [
        DilutionResponse.model_validate(analise)
        for analise in analises
    ]



def carregar_imagem_processada(
        session: Session,
        image_id: int,
        metodo: str,
        nome_arquivo: str,
        user_id: int
    ) -> FileResponse:

    # Verificação do método
    if metodo not in METODOS_PERMITIDOS:
        raise HTTPException(
            status_code=400,
            detail="Método inválido."
        )

    # Verificação do nome do arquivo
    if nome_arquivo not in IMAGENS_POR_METODO[metodo]:
        raise HTTPException(
            status_code=400,
            detail="Nome de arquivo inválido."
        )

    # Verificação da imagem
    consulta = select(Image).where(
        Image.id == image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    # Verificação da análise
    consulta = select(Dilution).where(
        Dilution.image_id == image_id,
        Dilution.metodo == metodo
    )

    analise = session.exec(consulta).first()

    if analise is None:
        raise HTTPException(
            status_code=404,
            detail="Análise não encontrada."
        )

    # Caminho da imagem processada
    caminho = (
        PASTA_PROCESSADAS
        / str(user_id)
        / str(image_id)
        / metodo
        / nome_arquivo
    )

    if not caminho.is_file():
        raise HTTPException(
            status_code=404,
            detail="Imagem processada não encontrada."
        )

    return FileResponse(
        path=caminho,
        media_type="image/png"
    )



def deletar_analise(
        session: Session,
        analise_id: int,
        user_id: int
    ) -> dict:

    # Consulta da análise e verificação do proprietário
    consulta = (
        select(Dilution)
        .join(Image, Dilution.image_id == Image.id)
        .where(
            Dilution.id == analise_id,
            Image.user_id == user_id
        )
    )

    analise = session.exec(consulta).first()

    if analise is None:
        raise HTTPException(
            status_code=404,
            detail="Análise não encontrada."
        )

    # Caminho da pasta
    pasta = (
        PASTA_PROCESSADAS
        / str(user_id)
        / str(analise.image_id)
        / analise.metodo
    )

    pasta_temporaria = pasta.with_name(
        f"{pasta.name}_{uuid4().hex}.tmp"
    )

    # Exclusão da análise
    try:

        if pasta.exists():
            pasta.rename(pasta_temporaria)

        session.delete(analise)
        session.commit()

    except Exception:

        session.rollback()

        if pasta_temporaria.exists():
            pasta_temporaria.rename(pasta)

        raise HTTPException(
            status_code=500,
            detail="Erro ao deletar a análise."
        )

    # Exclusão definitiva das imagens
    if pasta_temporaria.exists():
        shutil.rmtree(pasta_temporaria)

    return {
        "mensagem": "Análise deletada com sucesso."
    }