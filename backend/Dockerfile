# Imagem base
FROM python:3.12-slim

# Configurações do Python
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Diretório de trabalho
WORKDIR /app

# Definir versão do PyTorch: cpu ou cu121
ARG TORCH_VARIANT=cpu

# Instalar dependências do sistema
RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Copiar arquivo de dependências
COPY requirements.docker.txt .

# Atualizar pip
RUN pip install --no-cache-dir --upgrade pip

# Instalar PyTorch
RUN pip install --no-cache-dir \
    torch==2.5.1 \
    torchvision==0.20.1 \
    --index-url https://download.pytorch.org/whl/${TORCH_VARIANT}

# Instalar demais dependências
RUN pip install --no-cache-dir -r requirements.docker.txt

# Copiar aplicação
COPY . .

# Criar diretórios necessários
RUN mkdir -p storage weights

# Porta do backend
EXPOSE 8000

# Iniciar FastAPI
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]