import jwt

dados = {"user:": "maria"}

chave_secreta = "minha_chave_secreta"

token = jwt.encode(dados, chave_secreta, algorithm="HS256")

print("Token JWT:", token)

dados_decodificados = jwt.decode(token, chave_secreta, algorithms=["HS256"])

print("Dados decodificados:", dados_decodificados)

