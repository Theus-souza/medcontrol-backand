const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const bcrypt = require("bcryptjs");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const app = express();

app.use(cors());
app.use(express.json());

function limparCpf(cpf) {
  return String(cpf || "").replace(/\D/g, "");
}

function limparEmail(email) {
  return String(email || "").toLowerCase().trim();
}

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    mensagem: "API MedControl conectada ao Firebase"
  });
});

// IDOSOS

app.get("/idosos", async (req, res) => {
  try {
    const snapshot = await db.collection("idosos").get();

    const idosos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(idosos);
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao buscar idosos"
    });
  }
});

app.post("/idosos", async (req, res) => {
  try {
    const novoIdoso = {
      nome: req.body.nome,
      idade: req.body.idade,
      cpf: limparCpf(req.body.cpf),
      contatoResponsavel: req.body.contatoResponsavel || "",
      alergia: req.body.alergia || "",
      criadoEm: new Date().toISOString()
    };

    const docRef = await db.collection("idosos").add(novoIdoso);

    res.status(201).json({
      id: docRef.id,
      ...novoIdoso
    });
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao cadastrar idoso"
    });
  }
});

// MEDICAMENTOS

app.get("/medicamentos", async (req, res) => {
  try {
    const snapshot = await db.collection("medicamentos").get();

    const medicamentos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(medicamentos);
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao buscar medicamentos"
    });
  }
});

app.post("/medicamentos", async (req, res) => {
  try {
    const novoMedicamento = {
      nome: req.body.nome,
      dosagem: req.body.dosagem,
      horario: req.body.horario,
      observacao: req.body.observacao || "",
      criadoEm: new Date().toISOString()
    };

    const docRef = await db.collection("medicamentos").add(novoMedicamento);

    res.status(201).json({
      id: docRef.id,
      ...novoMedicamento
    });
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao cadastrar medicamento"
    });
  }
});

// USUÁRIOS

app.get("/usuarios", async (req, res) => {
  try {
    const snapshot = await db.collection("usuarios").get();

    const usuarios = snapshot.docs.map((doc) => {
      const dados = doc.data();

      return {
        id: doc.id,
        nome: dados.nome,
        email: dados.email,
        cpf: dados.cpf,
        tipo: dados.tipo,
        criadoEm: dados.criadoEm
      };
    });

    res.json(usuarios);
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao buscar usuários"
    });
  }
});

app.post("/usuarios", async (req, res) => {
  try {
    const nome = req.body.nome;
    const email = limparEmail(req.body.email || "");
    const cpf = limparCpf(req.body.cpf);
    const senha = String(req.body.senha || "");
    const tipo = req.body.tipo || "responsavel";

    if (!nome || !cpf || !senha) {
      return res.status(400).json({
        erro: "Nome, CPF e senha são obrigatórios"
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const usuario = {
      nome,
      email,
      cpf,
      senhaHash,
      tipo,
      criadoEm: new Date().toISOString()
    };

    const docRef = await db.collection("usuarios").add(usuario);

    res.status(201).json({
      id: docRef.id,
      nome,
      email,
      cpf,
      tipo,
      criadoEm: usuario.criadoEm
    });
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao cadastrar usuário"
    });
  }
});

// LOGIN COM CPF + SENHA

app.post("/login", async (req, res) => {
  try {
    const cpf = limparCpf(req.body.cpf);
    const senha = String(req.body.senha || "");

    if (!cpf || !senha) {
      return res.status(400).json({
        erro: "CPF e senha são obrigatórios"
      });
    }

    const snapshot = await db
      .collection("usuarios")
      .where("cpf", "==", cpf)
      .get();

    if (snapshot.empty) {
      return res.status(401).json({
        erro: "CPF ou senha inválidos"
      });
    }

    let usuarioEncontrado = null;
    let usuarioId = null;

    for (const doc of snapshot.docs) {
      const usuario = doc.data();

      if (!usuario.senhaHash) {
        continue;
      }

      const senhaCorreta = await bcrypt.compare(senha, usuario.senhaHash);

      if (senhaCorreta) {
        usuarioEncontrado = usuario;
        usuarioId = doc.id;
        break;
      }
    }

    if (!usuarioEncontrado) {
      return res.status(401).json({
        erro: "CPF ou senha inválidos"
      });
    }

    res.json({
      mensagem: "Login realizado com sucesso",
      usuario: {
        id: usuarioId,
        nome: usuarioEncontrado.nome,
        email: usuarioEncontrado.email,
        cpf: usuarioEncontrado.cpf,
        tipo: usuarioEncontrado.tipo
      }
    });
  } catch (error) {
    res.status(500).json({
      erro: "Erro ao fazer login"
    });
  }
});

app.listen(3333, () => {
  console.log("API MedControl rodando em http://localhost:3333");
});