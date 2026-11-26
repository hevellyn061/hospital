// Aplica uma lista de trocas em arquivos do projeto.
// Uso: node patch.cjs plano.json
// Cada item: { arquivo, antigo, novo } — "antigo" precisa existir exatamente uma vez.
// O arquivo pode estar em CRLF ou LF: o trecho é comparado sempre em LF e
// a quebra de linha original do arquivo é mantida.

const fs = require("fs");
const path = require("path");

const plano = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));

const semCR = texto => texto.replace(/\r\n/g, "\n");

for (const item of plano) {
    const arquivo = path.resolve(item.arquivo);
    const original = fs.readFileSync(arquivo, "utf8");

    const usaCRLF = original.includes("\r\n");
    const normalizado = semCR(original);

    const antigo = semCR(item.antigo);
    const ocorrencias = normalizado.split(antigo).length - 1;

    if (ocorrencias !== 1) {
        console.error(
            `FALHOU: ${item.arquivo} — trecho encontrado ${ocorrencias}x`
        );
        process.exit(1);
    }

    let novo = normalizado.replace(antigo, semCR(item.novo));

    if (usaCRLF) {
        novo = novo.replace(/\n/g, "\r\n");
    }

    fs.writeFileSync(arquivo, novo, "utf8");

    console.log(`ok: ${item.arquivo}`);
}
