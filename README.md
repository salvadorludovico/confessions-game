# Confessions Game 🎲

Um jogo de conversas de vulnerabilidade, inspirado no *Confessions Game* da The School of Life. Feito pra jogar sozinho, refletindo, ou passando o celular entre amigos numa conversa tarde da noite.

**Jogar:** https://salvadorludovico.github.io/confessions-game/

## Como funciona

1. Toque em **Rolar o dado** — o app sorteia de 1 a 5 e escolhe uma categoria:
   - 1 = Carreira · 2 = Dinheiro · 3 = Relacionamentos · 4 = Família · 5 = Curinga (temas íntimos)
2. Aparece uma pergunta direta, pra puxar reflexão de verdade — nunca repetida na mesma sessão.
3. **Rolar de novo** sorteia outra categoria. **Passo** troca a pergunta dentro do mesmo tema.
4. Quando as 25 perguntas de uma categoria acabam na sessão, o app avisa e reinicia só aquele tema.

125 perguntas originais (25 por categoria), em português do Brasil.

## Stack

Vanilla JS, HTML e CSS — sem framework, sem backend, sem npm. Funciona 100% offline depois do primeiro load e é instalável na tela inicial do celular (PWA com `manifest.json` + service worker).

```
index.html · styles.css · app.js · questions.js · manifest.json · sw.js · icons/
```

`localStorage` guarda apenas quais perguntas já saíram na sessão. Botão discreto de **reiniciar** zera tudo.

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Um servidor é necessário (não abra via `file://`) por causa do service worker.
