# Projeto 2: API Web E-commerce com Express.js e Node.js

Este é o meu projeto para a disciplina de Desenvolvimento Web Back End. O objetivo do **Projeto 2** foi construir uma aplicação web (API REST) utilizando o framework Express.js, integrando com as classes de persistência em banco de dados criadas no Projeto 1.

**Autor:** Luca Comine
**RA:** 2410311

A temática que escolhi para desenvolver o projeto foi a de um **E-commerce**, implementando as entidades principais: `Usuario`, `Produto` e `Pedido`. Fiz o projeto sozinho, aplicando os conceitos vistos em aula.

## Conceito do Projeto

A aplicação estende a biblioteca de persistência construída sobre o padrão **Active Record**, fornecendo endpoints HTTP para que clientes externos possam interagir com o sistema retornando dados no formato JSON.

As principais funcionalidades implementadas, conforme solicitado nos critérios de avaliação do Projeto 2, são:
*   **Rotas HTTP (GET/POST)** integradas com os casos de uso de E-commerce (`Usuario`, `Produto`, `Pedido`).
*   **Sessões de Autenticação** utilizando a biblioteca `express-session` para validar e manter o login do usuário.
*   **Armazenamento Seguro de Senhas:** As senhas são protegidas usando hash e salt com o módulo `crypto` nativo do Node.js.
*   **Validação de campos obrigatórios** emitindo mensagens claras de erro e códigos HTTP adequados.
*   **Proteção de Rotas:** Middlewares que verificam a autenticidade do usuário para criação de produtos e pedidos.

## Estrutura de Pastas

```
/
|-- /src
|   |-- BaseModel.js      # Classe base com a lógica CRUD
|   |-- database.js       # Gerenciador de conexão com o MongoDB
|   |-- logger.js         # Serviço para registrar erros
|   |-- Pedido.js         # Modelo de Pedido
|   |-- Produto.js        # Modelo de Produto
|   |-- Usuario.js        # Modelo de Usuário
|-- /logs
|   |-- errors.log        # Arquivo de log de erros
|-- index.js              # Script de demonstração
|-- package.json
```

## Como Usar

### Pré-requisitos
*   **Node.js** (v18 ou superior)
*   **MongoDB** rodando localmente na porta padrão (`mongodb://127.0.0.1:27017`)
*   **Cliente HTTP** (como Thunder Client, Insomnia ou Postman) para testar a API.

### Instalação

1.  Clone este repositório:
    ```bash
    git clone https://github.com/Lucaaaaaaaaaaaaaaa/Projeto2_WBE_LucaComine2410311.git
    ```
2.  Navegue até a pasta do projeto:
    ```bash
    cd Projeto2_WBE_LucaComine2410311
    ```
3.  Instale as dependências:
    ```bash
    npm install
    ```

### Executando o Servidor

Para iniciar o servidor web em conjunto com o banco de dados, rode o seguinte comando no seu terminal:
```bash
npm start
```
ou
```bash
node index.js
```