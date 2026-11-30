


document.getElementById("form-login").addEventListener("submit", async function(event) {

    event.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const senha = document.getElementById("senha").value;

    const mensagem = document.getElementById("erro-login");

    const botao = event.submitter;

    mensagem.textContent = "";

    if (!usuario || !senha) {
        mensagem.textContent = "Preencha o usuário e a senha.";
        return;
    }

    if (botao) {
        botao.disabled = true;
        botao.textContent = "Entrando...";
    }

    try {

        const resposta = await fetch("/api/auth/login", {
            method: "POST",

            credentials: "same-origin",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                usuario: usuario,
                senha: senha
            })
        });

        const texto = await resposta.text();

        let dados = {};

        if (texto) {
            try {
                dados = JSON.parse(texto);
            } catch {
                dados = { mensagem: texto };
            }
        }

        if (!resposta.ok) {

            mensagem.textContent =
                dados.mensagem ||
                dados.message ||
                "Usuário ou senha incorretos.";

            return;
        }

        window.location.replace("/");

    } catch (erro) {

        mensagem.textContent =
            "Não foi possível conectar ao servidor. Verifique se o sistema está iniciado.";

    } finally {

        if (botao) {
            botao.disabled = false;
            botao.textContent = "Entrar";
        }
    }

});
