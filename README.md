# Sistema para Análise Automática da Taxa de Diluição em Soldas

## Sobre o projeto

Sistema web desenvolvido como trabalho final da disciplina de Programação Avançada do curso de Engenharia Mecatrônica do Instituto Federal de Educação, Ciência e Tecnologia do Ceará (IFCE) — Campus Fortaleza.

O sistema tem como objetivo facilitar a análise da taxa de diluição em soldas por meio de técnicas de processamento digital de imagens e inteligência artificial.

## Desenvolvedoras

- Nayra Naara Gomes Macario
- Ana Iasmim

## Funcionalidades

- Cadastro e autenticação de usuários.
- Gerenciamento de imagens de soldas.
- Cálculo manual da taxa de diluição.
- Cálculo semiautomático utilizando pontos de referência.
- Cálculo automático utilizando processamento digital de imagens e segmentação.
- Visualização das etapas do processamento.
- Comparação dos resultados obtidos pelos diferentes métodos.
- Armazenamento das análises realizadas.

## Tecnologias utilizadas

### Backend

- Python 3.12
- FastAPI
- SQLite
- SQLModel
- OpenCV
- NumPy
- Scikit-image
- PyTorch
- Segment Anything Model (SAM)
- JWT

### Frontend

- React
- Vite
- JavaScript
- CSS
- HTML Canvas
- Recharts

### Infraestrutura

- Docker
- Docker Compose
- NVIDIA Container Toolkit (opcional)

## Estrutura do projeto

    solda-diluicao-web/
    ├── backend/
    │   ├── app/
    │   ├── storage/
    │   ├── weights/
    │   ├── .env.example
    │   ├── .dockerignore
    │   ├── Dockerfile
    │   ├── requirements.txt
    │   └── requirements.docker.txt
    ├── frontend/
    │   ├── src/
    │   ├── public/
    │   ├── .dockerignore
    │   ├── Dockerfile
    │   └── package.json
    ├── docker-compose.yml
    ├── docker-compose.gpu.yml
    └── README.md

## Executando o projeto com Docker

### 1. Pré-requisitos

- Docker instalado.
- Docker Compose instalado.
- Conexão com a internet para a instalação inicial das dependências e obtenção dos pesos do modelo.

O sistema pode ser executado utilizando CPU ou GPU NVIDIA.

### 2. Clonar o repositório

    git clone URL_DO_REPOSITORIO
    cd solda-diluicao-web

É necessário possuir permissão de acesso ao repositório.

### 3. Configurar as variáveis de ambiente

Na raiz do projeto, execute:

    cp backend/.env.example backend/.env

Gere uma chave secreta:

    openssl rand -hex 32

Substitua o valor de SECRET_KEY no arquivo backend/.env pela chave gerada.

### 4. Baixar os pesos do modelo SAM

O sistema utiliza o Segment Anything Model com arquitetura ViT-B.

Crie os diretórios necessários:

    mkdir -p backend/weights backend/storage

Baixe os pesos do modelo:

    wget -O backend/weights/sam_vit_b_01ec64.pth https://dl.fbaipublicfiles.com/segment_anything/sam_vit_b_01ec64.pth

O arquivo deverá estar localizado em:

    backend/weights/sam_vit_b_01ec64.pth

### 5. Executar utilizando CPU

A execução em CPU é a configuração padrão e não exige uma GPU NVIDIA.

    docker compose up --build

Nas próximas execuções:

    docker compose up

### 6. Executar utilizando GPU NVIDIA (opcional)

Para utilizar aceleração por GPU, é necessário possuir:

- GPU NVIDIA compatível com CUDA 12.1.
- Driver NVIDIA compatível.
- NVIDIA Container Toolkit instalado e configurado.
- Docker Compose com suporte à configuração de GPU.

Documentação para instalação do NVIDIA Container Toolkit:

https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html

Verifique se o Docker possui acesso à GPU:

    docker run --rm --gpus all ubuntu nvidia-smi

Construa e execute o sistema utilizando GPU:

    docker compose -f docker-compose.yml -f docker-compose.gpu.yml up --build

Nas próximas execuções:

    docker compose -f docker-compose.yml -f docker-compose.gpu.yml up

O sistema identifica automaticamente a disponibilidade da GPU durante o processamento.

### 7. Acessar o sistema

Frontend:

http://localhost:5173

Documentação da API (Swagger):

http://localhost:8000/docs

### 8. Encerrar o sistema

    docker compose down

## Persistência dos dados

O banco de dados SQLite, as imagens enviadas pelos usuários e as imagens processadas são armazenados no diretório backend/storage.

Os pesos do modelo são armazenados no diretório backend/weights.

Esses diretórios são montados nos containers, permitindo que os dados permaneçam disponíveis mesmo após o encerramento ou a recriação dos containers.

Os modos CPU e GPU compartilham os mesmos dados.

## Comandos úteis

Verificar os containers:

    docker compose ps

Visualizar os logs:

    docker compose logs -f

Verificar a disponibilidade da GPU no backend:

    docker exec solda-backend python -c "import torch; print(torch.cuda.is_available())"

Listar as imagens Docker:

    docker images

Encerrar e remover os containers:

    docker compose down

## Instituição

Instituto Federal de Educação, Ciência e Tecnologia do Ceará — Campus Fortaleza.

Curso: Engenharia Mecatrônica.

Disciplina: Programação Avançada.

2026.