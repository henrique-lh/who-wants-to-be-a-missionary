// Verse texts are Almeida 1911 (a 1911 reprint of the 1900 edition), public domain, copied as printed from the
// CrossWire SWORD module PorAlmeida1911. Puzzles that quote the text must match this spelling.
export const PuzzleType = Object.freeze({ ORDER: 'order', FIND: 'find', TYPE: 'type' })
export const MapId = Object.freeze({ VALLEY: 'valley', EDEN: 'eden' })

export const VERSES = {
  'Gênesis 1:3': 'E disse Deus: Haja luz: e houve luz.',
  'Gênesis 1:7': 'E fez Deus a expansão, e fez separação entre as aguas que estavam debaixo da expansão e as aguas que estavam sobre a expansão: e assim foi.',
  'Gênesis 1:9': 'E disse Deus: Ajuntem-se as aguas debaixo dos céus n\'um logar; e appareça a porção secca: e assim foi.',
  'Gênesis 1:16': 'E fez Deus os dois grandes luminares: o luminar maior para governar o dia, e o luminar menor para governar a noite; e as estrellas.',
  'Gênesis 1:21': 'E Deus creou as grandes balêas, e todo o reptil de alma vivente que as aguas abundantemente produziram conforme as suas especies; e toda a ave de azas conforme a sua especie: e viu Deus que era bom.',
  'Gênesis 1:27': 'E creou Deus o homem á sua imagem: á imagem de Deus o creou: macho e femea os creou.',
  'Gênesis 1:31': 'E viu Deus tudo quanto tinha feito, e eis que era muito bom: e foi a tarde, e a manhã, o dia sexto.',
  'Gênesis 2:2': 'E havendo Deus acabado no dia setimo a sua obra, que tinha feito, descançou no setimo dia de toda a sua obra, que tinha feito.',
  'Gênesis 2:8': 'E plantou o Senhor Deus um jardim no Eden, da banda do oriente: e poz ali o homem que tinha formado.',
  'Gênesis 2:16-17': 'E ordenou o Senhor Deus ao homem, dizendo: De toda a arvore do jardim comerás livremente, mas da arvore da sciencia do bem e do mal, d\'ella não comerás; porque no dia em que d\'ella comeres, certamente morrerás.',
  'Gênesis 2:23': 'E disse Adão: Esta é agora osso dos meus ossos, e carne da minha carne: esta será chamada varôa, porquanto do varão foi tomada.',
  'Gênesis 3:7': 'Então foram abertos os olhos de ambos, e conheceram que estavam nús; e coseram folhas de figueira, e fizeram para si aventaes.',
  'Gênesis 3:14': 'Então o Senhor Deus disse á serpente: Porquanto fizeste isto, maldita serás mais que toda a besta, e mais que todos os animaes do campo: sobre o teu ventre andarás, e pó comerás todos os dias da tua vida.',
  'Gênesis 3:15': 'E porei inimizade entre ti e a mulher, e entre a tua semente e a sua semente: esta te ferirá a cabeça, e tu lhe ferirás o calcanhar.',
  'Gênesis 3:16': 'E á mulher disse: Multiplicarei grandemente a tua dôr, e a tua conceição; com dôr parirás filhos; e o teu desejo será para o teu marido, e elle te dominará.',
  'Gênesis 3:19': 'No suor do teu rosto comerás o teu pão, até que te tornes á terra; porque d\'ella foste tomado: porquanto és pó, e em pó te tornarás.',
  'Gênesis 3:21': 'E fez o Senhor Deus a Adão e a sua mulher tunicas de pelles, e os vestiu.',
  'Gênesis 3:23': 'O Senhor Deus, pois, o enviou fóra do jardim do Eden, para lavrar a terra de que fôra tomado.',
  'Gênesis 3:24': 'E havendo lançado fóra o homem, poz cherubins ao oriente do jardim do Eden, e uma espada inflammada que andava ao redor, para guardar o caminho da arvore da vida.',
}

export const quote = (ref) => `${ref}: "${VERSES[ref]}"`

export const DONE_LINES = ['Não há mais nada aqui.']

const FOUND_SHARD = 'Você encontrou um fragmento de uma gema maior. Uma ponte se ergueu sobre o rio.'
const DEEP_RIVER = 'O rio é fundo demais para atravessar aqui.'
// Doors of the region puzzles. Each one opens with a shard of the Genesis gem, and the gate needs all of them.
const SHARDS = ['A', 'B', 'C', 'D']

// A day stone asks what happened on its day, with a hint and no passage named. The right word lights the stone,
// gives the player that day's gem and puts the verse in the notebook.
const dayStone = (day, ref, hint, answer, keywords) => ({
  title: `Pedra do ${day} dia`,
  ref,
  puzzle: {
    type: PuzzleType.TYPE,
    prompt: `${hint} O que Deus fez neste dia?`,
    slots: ['Resposta'],
    items: [answer],
    keywords: [keywords],
    solvedLines: ['A pedra se acendeu e deixou uma gema na sua mão.', quote(ref)],
  },
})

// A trail with a `map` leads into that area; the others only say where they go.
const unbuilt = (place) => ({ closedLines: [`Esta trilha leva ${place}. Ainda não dá para seguir por ela.`] })

// Landmarks give puzzles, keyed by their lowercase letter; the uppercase letter is the door they open.
// Readings are stones the player reads into the notebook. A puzzle only starts once its `needs` are
// read (reading keys) or opened (door letters). A landmark without a puzzle type opens its door when visited with its needs met. ORDER items are listed in the correct order and shuffled
// on screen. FIND steps list the items to pick, step by step, in any order within a step. TYPE items are filled in order by
// typing one of the item's keywords (lowercase, no accents); the slot shows the item once it is right.
// Event labels are paraphrases, not quotes.
export const CHAPTERS = {
  [MapId.VALLEY]: {
    introLines: [
      'Você mora num vale remoto entre montanhas, a dias da estrada mais próxima. Ali a fé é proibida.',
      'Os chefes do vale queimam toda Bíblia que encontram. Os cristãos se reúnem escondidos.',
      'A igreja que se reunia numa casa tinha uma última Bíblia. Quando os chefes expulsaram o ancião, ele teve uma noite para agir.',
      'Ele desmontou o livro e deu cada parte a um guardião diferente, espalhados pelo vale. Cada guardião escondeu as suas páginas e deixou uma tranca no esconderijo.',
      'Além do passo da montanha há uma gráfica que pode imprimir muitas Bíblias, mas só a partir de um exemplar inteiro.',
      'A última instrução do ancião foi juntar todas as páginas, refazer o livro e levá-lo pelo passo.',
      'Você creu há poucos meses, e foi ele quem ensinou você. Agora você está na casa vazia dele. Cada trilha do vale leva a uma parte da região.',
      'Setas: andar. Z: ler e confirmar. X: voltar. C: caderno.',
    ],
    readings: {},
    puzzles: {},
    shards: [],
    trails: {
      e: { map: MapId.EDEN },
      f: unbuilt('à vila de pescadores, abaixo da represa'),
      g: unbuilt('ao mercado na boca do vale'),
      i: unbuilt('ao acampamento dos pastores, na estrada velha'),
      j: unbuilt('à fazenda de ovelhas'),
      k: unbuilt('à casa do curandeiro'),
      l: unbuilt('à menor aldeia da região'),
      m: unbuilt('ao lago dos barcos de pesca'),
      n: unbuilt('ao cemitério e à gruta'),
      o: unbuilt('ao passo da montanha, por onde as mulas saem do vale'),
      p: unbuilt('ao cume, onde o sol nasce'),
    },
  },
  [MapId.EDEN]: {
    introLines: ['A trilha termina num jardim.', quote('Gênesis 2:8')],
    exitLines: ['Você deixou o jardim pelo oriente e voltou ao vale.'],
    shards: SHARDS,
    readings: {
      1: dayStone('primeiro', 'Gênesis 1:3', 'Primeiro dia. Trevas cobriam o abismo, até a primeira palavra.', 'Luz', ['luz']),
      2: dayStone('segundo', 'Gênesis 1:7', 'Segundo dia. Águas em cima, águas embaixo.', 'Céus', [
        'ceus', 'ceu', 'firmamento', 'expansao',
      ]),
      3: dayStone('terceiro', 'Gênesis 1:9', 'Terceiro dia. As águas se ajuntaram num só lugar.', 'Terra', [
        'terra', 'seca', 'mares', 'mar', 'plantas', 'erva', 'ervas', 'arvores',
      ]),
      4: dayStone('quarto', 'Gênesis 1:16', 'Quarto dia. Sinais para as estações, os dias e os anos.', 'Luminares', [
        'luminares', 'luminar', 'sol', 'lua', 'estrelas', 'estrela',
      ]),
      5: dayStone('quinto', 'Gênesis 1:21', 'Quinto dia. Uns nadam, outros voam.', 'Peixes e aves', [
        'peixes', 'peixe', 'aves', 'ave', 'passaros', 'passaro', 'baleias',
      ]),
      6: dayStone('sexto', 'Gênesis 1:27', 'Sexto dia. Feito do pó, à imagem de quem o fez.', 'Homem', [
        'homem', 'humano', 'humanidade', 'adao', 'mulher', 'animais',
      ]),
      7: dayStone('sétimo', 'Gênesis 2:2', 'Sétimo dia. A obra estava acabada.', 'Descanso', [
        'descansou', 'descanso', 'repousou', 'repouso', 'cessou', 'nada',
      ]),
      O: { title: 'A ordem de Deus', ref: 'Gênesis 2:16-17' },
      S: { title: 'O que foi dito à serpente', ref: 'Gênesis 3:14' },
      M: { title: 'O que foi dito à mulher', ref: 'Gênesis 3:16' },
      H: { title: 'O que foi dito ao homem', ref: 'Gênesis 3:19' },
    },
    puzzles: {
      a: {
        needs: ['1', '2', '3', '4', '5', '6', '7'],
        missingLines: (count) => [
          'Sete pedestais formam um círculo. Na base, uma inscrição: "No principio..."',
          `Cada pedestal espera a gema de um dia. Ainda faltam ${count}.`,
        ],
        closedLines: [DEEP_RIVER],
        solvedLines: ['As sete gemas encontraram seus lugares.', quote('Gênesis 1:31'), FOUND_SHARD],
      },
      b: {
        type: PuzzleType.ORDER,
        needs: [],
        closedLines: [DEEP_RIVER],
        prompt: 'Ponha o relato de Gênesis 2 na ordem.',
        introLines: ['Uma pedra grande conta como o homem e a mulher foram feitos, mas as frases estão fora de ordem.'],
        items: [
          'Deus formou o homem do pó da terra.',
          'Soprou em seus narizes o fôlego da vida.',
          'Pôs o homem no jardim do Éden.',
          'O homem deu nome aos animais.',
          'Fez cair um sono pesado sobre o homem.',
          'Da costela, formou a mulher.',
        ],
        solvedLines: [quote('Gênesis 2:23'), FOUND_SHARD],
      },
      c: {
        type: PuzzleType.FIND,
        needs: ['O'],
        missingLines: () => ['Junto à árvore, falas estão gravadas no chão, mas você não tem com o que compará-las.'],
        closedLines: [DEEP_RIVER],
        prompt: 'Deus disse: "De toda a arvore do jardim comerás livremente, mas da arvore da sciencia do bem e do mal, d\'ella não comerás; porque no dia em que d\'ella comeres, certamente morrerás."',
        introLines: ['No meio do jardim estão as árvores. Junto a elas, as falas da serpente e da mulher estão gravadas no chão.'],
        items: [
          'Serpente: "Não comereis de toda a arvore do jardim?"',
          'Mulher: "Do fructo das arvores do jardim comeremos"',
          'Mulher: "Não comereis d\'elle"',
          'Mulher: "nem n\'elle tocareis"',
          'Serpente: "Certamente não morrereis."',
          'Serpente: "no dia em que d\'elle comerdes"',
        ],
        steps: [{ label: 'Marque cada trecho que mudou.', answers: [0, 1, 3, 4] }],
        solvedLines: ['Você encontrou cada mudança.', quote('Gênesis 3:7'), FOUND_SHARD],
      },
      d: {
        type: PuzzleType.FIND,
        needs: ['S', 'M', 'H'],
        missingLines: (count) => ['Uma pedra rachada pergunta o que foi dito a cada um.', `Você ainda não conhece ${count} das respostas.`],
        closedLines: [DEEP_RIVER],
        prompt: 'Separe as sentenças de Gênesis 3:14-19.',
        introLines: ['Uma pedra rachada pergunta: o que foi dito a cada um?'],
        items: [
          'Andará sobre o ventre.',
          'Comerá pó todos os dias da vida.',
          'Terá dor ao dar à luz filhos.',
          'O desejo será para o marido.',
          'Comerá o pão no suor do rosto.',
          'Tornará ao pó.',
        ],
        steps: [
          { label: 'O que foi dito à serpente?', answers: [0, 1] },
          { label: 'O que foi dito à mulher?', answers: [2, 3] },
          { label: 'O que foi dito ao homem?', answers: [4, 5] },
        ],
        solvedLines: [quote('Gênesis 3:23'), FOUND_SHARD],
      },
      e: {
        type: PuzzleType.ORDER,
        needs: SHARDS,
        missingLines: () => ['Os querubins guardam o caminho.'],
        closedLines: ['Uma espada inflamada guarda a passagem.'],
        prompt: 'Cada fragmento tem uma frase gravada. Encaixe-os na ordem do relato.',
        introLines: [quote('Gênesis 3:24')],
        items: [
          '"No principio creou Deus os céus e a terra..."',
          '"E formou o Senhor Deus o homem do pó da terra..."',
          '"Ora a serpente era mais astuta que todas as alimarias do campo..."',
          '"E ouviram a voz do Senhor Deus, que passeava no jardim..."',
        ],
        gem: 'Gênesis',
        solvedLines: [
          'Os quatro fragmentos se uniram na gema do Gênesis. Ela brilha num engaste da capa.',
          quote('Gênesis 3:21'),
          quote('Gênesis 3:15'),
          'O caminho para o oriente está aberto.',
        ],
      },
    },
  },
}
