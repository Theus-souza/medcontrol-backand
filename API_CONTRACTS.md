# Contratos da API — MedControl

Base URL:

http://localhost:3333

## 1. Login

**Método:** POST  
**Endpoint:** /login

**Descrição:** Realiza login usando CPF e senha.

**Body:**

{
  "cpf": "723.624.610-76",
  "senha": "1234"
}

**Resposta de sucesso:**

{
  "mensagem": "Login realizado com sucesso",
  "usuario": {
    "id": "abc123",
    "nome": "Matheus",
    "email": "",
    "cpf": "72362461076",
    "tipo": "responsavel"
  }
}

---

## 2. Cadastro de usuário

**Método:** POST  
**Endpoint:** /usuarios

**Descrição:** Cadastra um usuário responsável.

**Body:**

{
  "nome": "Matheus",
  "cpf": "723.624.610-76",
  "senha": "1234",
  "tipo": "responsavel"
}

---

## 3. Listar idosos

**Método:** GET  
**Endpoint:** /idosos

**Descrição:** Lista todos os idosos cadastrados.

---

## 4. Cadastro de idoso

**Método:** POST  
**Endpoint:** /idosos

**Descrição:** Cadastra um idoso.

**Body:**

{
  "nome": "Maria",
  "idade": "78",
  "cpf": "111.222.333-44",
  "contatoResponsavel": "79999999999",
  "alergia": "Dipirona"
}

---

## 5. Listar medicamentos

**Método:** GET  
**Endpoint:** /medicamentos

**Descrição:** Lista todos os medicamentos cadastrados.

---

## 6. Cadastro de medicamento

**Método:** POST  
**Endpoint:** /medicamentos

**Descrição:** Cadastra um medicamento.

**Body:**

{
  "nome": "Dipirona",
  "dosagem": "500mg",
  "horario": "08:00",
  "observacao": "Tomar após o café"
}

---

## Verbos da API

GET: usado para buscar dados.  
POST: usado para enviar ou cadastrar dados.  
PUT: pode ser usado futuramente para atualizar dados completos.  
PATCH: pode ser usado futuramente para atualizar parte dos dados.  
DELETE: pode ser usado futuramente para apagar dados.
