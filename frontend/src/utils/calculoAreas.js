// Carregar a imagem original
function carregarImagem(url) {

    return new Promise((resolve, reject) => {

        const imagem = new Image();

        imagem.onload = () => resolve(imagem);

        imagem.onerror = () => reject(
            new Error("Não foi possível carregar a imagem.")
        );

        imagem.src = url;
    });
}


// Criar a máscara binária do contorno
function criarMascara(contorno, largura, altura) {

    const canvas = document.createElement("canvas");

    canvas.width = largura;
    canvas.height = altura;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, largura, altura);

    ctx.beginPath();

    ctx.moveTo(contorno[0].x, contorno[0].y);

    for (let i = 1; i < contorno.length; i++) {

        ctx.lineTo(
            contorno[i].x,
            contorno[i].y
        );
    }

    ctx.closePath();

    ctx.fillStyle = "#FFFFFF";
    ctx.fill("evenodd");

    return ctx.getImageData(
        0, 0, largura, altura
    ).data;
}


// Calcular as áreas superior e inferior
export async function calcularAreas(
    imagem,
    contorno,
    linha
) {

    // Validação do contorno
    if (contorno.length < 3) {

        throw new Error(
            "Desenhe um contorno válido ao redor da solda."
        );
    }

    // Validação da linha divisória
    if (linha.length !== 2) {

        throw new Error(
            "Desenhe a linha divisória da solda."
        );
    }

    const [pontoA, pontoB] = linha;

    if (pontoA.x === pontoB.x) {

        throw new Error(
            "A linha divisória não pode ser vertical."
        );
    }

    // Carregamento da imagem
    const img = await carregarImagem(imagem.url);

    const largura = img.naturalWidth;
    const altura = img.naturalHeight;

    // Criação da máscara
    const mascara = criarMascara(
        contorno,
        largura,
        altura
    );

    // Equação da reta: y = ax + b
    const a = (
        (pontoB.y - pontoA.y) /
        (pontoB.x - pontoA.x)
    );

    const b = pontoA.y - a * pontoA.x;

    // Inicialização das áreas
    let areaCima = 0;
    let areaBaixo = 0;


    // ==========================================
    // CANVAS 1: IMAGEM DO DESENHO MANUAL
    // ==========================================

    const canvas = document.createElement("canvas");

    canvas.width = largura;
    canvas.height = altura;

    const ctx = canvas.getContext("2d");

    ctx.drawImage(img, 0, 0);

    const imagemFinal = ctx.getImageData(
        0, 0, largura, altura
    );

    const pixels = imagemFinal.data;


    // ==========================================
    // CANVAS 2: IMAGEM DAS ÁREAS COLORIDAS
    // ==========================================

    const canvasAreas = document.createElement("canvas");

    canvasAreas.width = largura;
    canvasAreas.height = altura;

    const ctxAreas = canvasAreas.getContext("2d");

    ctxAreas.drawImage(img, 0, 0);

    const imagemAreas = ctxAreas.getImageData(
        0, 0, largura, altura
    );

    const pixelsAreas = imagemAreas.data;


    // Cores do desenho manual
    const COR_AZUL = [0, 120, 255];
    const COR_AMARELO = [255, 210, 0];

    // Cores da imagem das áreas
    const COR_REFORCO = [255, 121, 80];
    const COR_METAL_BASE_FUNDIDO = [234, 216, 173];

    const alpha = 0.45;


    // ==========================================
    // CLASSIFICAÇÃO E PINTURA DOS PIXELS
    // ==========================================

    for (let y = 0; y < altura; y++) {

        for (let x = 0; x < largura; x++) {

            const indice = (
                (y * largura + x) * 4
            );

            // Ignorar pixels externos ao contorno
            if (mascara[indice] < 128) {
                continue;
            }

            // Posição da reta na coordenada x
            const yLinha = a * (x + 0.5) + b;

            let cor;
            let corArea;

            if (y + 0.5 < yLinha) {

                areaCima++;

                // Área superior
                cor = COR_AZUL;
                corArea = COR_REFORCO;

            } else {

                areaBaixo++;

                // Área inferior
                cor = COR_AMARELO;
                corArea = COR_METAL_BASE_FUNDIDO;
            }

            // Sobreposição semitransparente
            // na imagem do desenho manual
            for (let canal = 0; canal < 3; canal++) {

                pixels[indice + canal] = (
                    pixels[indice + canal] * (1 - alpha)
                    + cor[canal] * alpha
                );
            }

            // Preenchimento sólido
            // na imagem das áreas coloridas
            pixelsAreas[indice] = corArea[0];
            pixelsAreas[indice + 1] = corArea[1];
            pixelsAreas[indice + 2] = corArea[2];
            pixelsAreas[indice + 3] = 255;
        }
    }


    // ==========================================
    // VALIDAÇÃO DAS ÁREAS
    // ==========================================

    if (areaCima === 0 && areaBaixo === 0) {

        throw new Error(
            "O contorno desenhado não possui uma área válida."
        );
    }

    if (areaCima === 0 || areaBaixo === 0) {

        throw new Error(
            "A linha divisória deve separar o contorno em duas regiões."
        );
    }


    // Atualizar os dois Canvas
    ctx.putImageData(imagemFinal, 0, 0);
    ctxAreas.putImageData(imagemAreas, 0, 0);


    // ==========================================
    // FINALIZAÇÃO DA IMAGEM DO DESENHO MANUAL
    // ==========================================

    // Desenhar o contorno da solda
    ctx.beginPath();

    ctx.moveTo(contorno[0].x, contorno[0].y);

    for (let i = 1; i < contorno.length; i++) {

        ctx.lineTo(
            contorno[i].x,
            contorno[i].y
        );
    }

    ctx.closePath();

    ctx.strokeStyle = "#16A34A";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Desenhar a reta divisória prolongada
    ctx.beginPath();

    ctx.moveTo(0, b);

    ctx.lineTo(
        largura - 1,
        a * (largura - 1) + b
    );

    ctx.strokeStyle = "#DC2626";
    ctx.lineWidth = 2;
    ctx.stroke();


    // ==========================================
    // EXPORTAÇÃO DAS IMAGENS
    // ==========================================

    // Exportar o desenho manual em PNG
    const imagemDesenhada = await new Promise(
        (resolve, reject) => {

            canvas.toBlob(blob => {

                if (!blob) {

                    reject(
                        new Error(
                            "Erro ao gerar a imagem desenhada."
                        )
                    );

                    return;
                }

                resolve(blob);

            }, "image/png");
        }
    );

    // Exportar a imagem das áreas coloridas em PNG
    const imagemAreasColoridas = await new Promise(
        (resolve, reject) => {

            canvasAreas.toBlob(blob => {

                if (!blob) {

                    reject(
                        new Error(
                            "Erro ao gerar a imagem das áreas."
                        )
                    );

                    return;
                }

                resolve(blob);

            }, "image/png");
        }
    );

    return {
        area_cima: areaCima,
        area_baixo: areaBaixo,
        imagem_desenhada: imagemDesenhada,
        imagem_areas: imagemAreasColoridas,
        imagem_base64: canvas.toDataURL("image/png"),
        areas_base64: canvasAreas.toDataURL("image/png")
    };
}