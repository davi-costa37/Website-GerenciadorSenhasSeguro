import { initializeApp } from "https://www.gstatic.com/firebasejs/11.8.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC53lgc_Tm2jrK8Pi5z4K2RT2folreW_-g",
  authDomain: "meu-site-168f9.firebaseapp.com",
  projectId: "meu-site-168f9",
  storageBucket: "meu-site-168f9.firebasestorage.app",
  messagingSenderId: "1070514361021",
  appId: "1:1070514361021:web:c5c7075196dbb23d7eddd4",
  measurementId: "G-WXXZ71B7Y7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const loginArea = document.getElementById("loginArea");
const appArea = document.getElementById("appArea");

const email = document.getElementById("email");
const senhaLogin = document.getElementById("senhaLogin");
const msgLogin = document.getElementById("msgLogin");

const chaveMestre = document.getElementById("chaveMestre");
const site = document.getElementById("site");
const usuario = document.getElementById("usuario");
const senhaSite = document.getElementById("senhaSite");
const observacao = document.getElementById("observacao");

const listaSenhas = document.getElementById("listaSenhas");
const busca = document.getElementById("busca");
const btnExibirMais = document.getElementById("btnExibirMais");

const btnEntrar = document.getElementById("btnEntrar");
const btnCadastrar = document.getElementById("btnCadastrar");
const btnSair = document.getElementById("btnSair");
const btnSalvar = document.getElementById("btnSalvar");
const btnResetSenha = document.getElementById("btnResetSenha");

let usuarioLogado = null;
let todasSenhas = [];
let quantidadeExibida = 5;

btnCadastrar.addEventListener("click", async () => {
  try {
    await createUserWithEmailAndPassword(auth, email.value, senhaLogin.value);
    msgLogin.textContent = "Conta criada com sucesso!";
  } catch (erro) {
    msgLogin.textContent = "Erro: " + erro.message;
  }
});

btnEntrar.addEventListener("click", async () => {
  try {
    await signInWithEmailAndPassword(auth, email.value, senhaLogin.value);
  } catch (erro) {
    msgLogin.textContent = "Erro ao entrar: " + erro.message;
  }
});

btnResetSenha.addEventListener("click", async () => {
  const emailUsuario = email.value.trim();

  if (!emailUsuario) {
    alert("Digite seu e-mail primeiro.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, emailUsuario);

    alert(
      "E-mail de redefinição enviado! Verifique sua caixa de entrada e também a pasta de spam."
    );
  } catch (erro) {
    console.error(erro);

    if (erro.code === "auth/user-not-found") {
      alert("Nenhuma conta encontrada com este e-mail.");
    } else if (erro.code === "auth/invalid-email") {
      alert("E-mail inválido.");
    } else {
      alert("Erro ao enviar e-mail de redefinição.");
    }
  }
});

btnSair.addEventListener("click", async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, async (user) => {
  if (user) {
    usuarioLogado = user;

    loginArea.classList.add("hidden");
    appArea.classList.remove("hidden");

    await carregarSenhas();
  } else {
    usuarioLogado = null;
    todasSenhas = [];

    loginArea.classList.remove("hidden");
    appArea.classList.add("hidden");
  }
});

btnSalvar.addEventListener("click", async () => {
  if (!usuarioLogado) return alert("Faça login primeiro.");
  if (!chaveMestre.value) return alert("Digite uma chave mestra.");

  if (!site.value || !usuario.value || !senhaSite.value) {
    return alert("Preencha site, usuário e senha.");
  }

  const senhaCriptografada = await criptografar(
    senhaSite.value,
    chaveMestre.value
  );

  await addDoc(collection(db, "senhas"), {
    uid: usuarioLogado.uid,
    site: site.value,
    usuario: usuario.value,
    senha: senhaCriptografada,
    observacao: observacao.value,
    criadoEm: serverTimestamp()
  });

  site.value = "";
  usuario.value = "";
  senhaSite.value = "";
  observacao.value = "";

  quantidadeExibida = 5;
  await carregarSenhas();
});

async function carregarSenhas() {
  listaSenhas.innerHTML = "";
  todasSenhas = [];

  const q = query(
    collection(db, "senhas"),
    where("uid", "==", usuarioLogado.uid)
  );

  const resultado = await getDocs(q);

  resultado.forEach((documento) => {
    todasSenhas.push({
      id: documento.id,
      ...documento.data()
    });
  });

  renderizarSenhas();
}

function renderizarSenhas() {
  listaSenhas.innerHTML = "";

  const textoBusca = busca.value.toLowerCase().trim();

  const filtradas = todasSenhas.filter((item) => {
    return item.site.toLowerCase().includes(textoBusca);
  });

  const senhasParaMostrar = filtradas.slice(0, quantidadeExibida);

  if (senhasParaMostrar.length === 0) {
    listaSenhas.innerHTML = "<p>Nenhuma senha encontrada.</p>";
  }

  senhasParaMostrar.forEach((dados) => {
    const div = document.createElement("div");
    div.className = "item";

    div.innerHTML = `
      <p><strong>Site:</strong> ${dados.site}</p>
      <p><strong>Usuário:</strong> ${dados.usuario}</p>
      <p><strong>Senha:</strong> <span id="senha-${dados.id}">********</span></p>
      <p><strong>Obs:</strong> ${dados.observacao || "Nenhuma"}</p>

      <button class="ver">Ver senha</button>
      <button class="excluir">Excluir</button>
    `;

    const btnVer = div.querySelector(".ver");
    const btnExcluir = div.querySelector(".excluir");

    btnVer.addEventListener("click", async () => {
      if (!chaveMestre.value) {
        return alert("Digite a chave mestra.");
      }

      try {
        const senhaOriginal = await descriptografar(
          dados.senha,
          chaveMestre.value
        );

        document.getElementById(`senha-${dados.id}`).textContent = senhaOriginal;
      } catch {
        alert("Chave mestra incorreta.");
      }
    });

    btnExcluir.addEventListener("click", async () => {
      const confirmar = confirm("Deseja excluir essa senha?");
      if (!confirmar) return;

      await deleteDoc(doc(db, "senhas", dados.id));
      await carregarSenhas();
    });

    listaSenhas.appendChild(div);
  });

  if (filtradas.length > quantidadeExibida) {
    btnExibirMais.style.display = "block";
  } else {
    btnExibirMais.style.display = "none";
  }
}

busca.addEventListener("input", () => {
  quantidadeExibida = 5;
  renderizarSenhas();
});

btnExibirMais.addEventListener("click", () => {
  quantidadeExibida += 5;
  renderizarSenhas();
});

async function gerarChave(senha) {
  const encoder = new TextEncoder();

  const chaveBase = await crypto.subtle.importKey(
    "raw",
    encoder.encode(senha),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: encoder.encode("gerenciador-senhas-salt"),
      iterations: 100000,
      hash: "SHA-256"
    },
    chaveBase,
    {
      name: "AES-GCM",
      length: 256
    },
    false,
    ["encrypt", "decrypt"]
  );
}

async function criptografar(texto, senhaMestra) {
  const encoder = new TextEncoder();
  const chave = await gerarChave(senhaMestra);
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const criptografado = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv
    },
    chave,
    encoder.encode(texto)
  );

  return {
    iv: Array.from(iv),
    conteudo: Array.from(new Uint8Array(criptografado))
  };
}

async function descriptografar(dados, senhaMestra) {
  const decoder = new TextDecoder();
  const chave = await gerarChave(senhaMestra);

  const descriptografado = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: new Uint8Array(dados.iv)
    },
    chave,
    new Uint8Array(dados.conteudo)
  );

  return decoder.decode(descriptografado);
}
