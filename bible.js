// Verse texts are the Bíblia Livre Para Todos (BLT, CC BY-SA 4.0, Free Bible Ministry), copied as the author supplies
// each verse. Puzzles that quote the text must match it.
export const PuzzleType = Object.freeze({ ORDER: 'order', SORT: 'sort', TYPE: 'type', CHOICE: 'choice' })
export const MapId = Object.freeze({ VALLEY: 'valley', CREATION: 'creation', FALL: 'fall', FLOOD: 'flood', HOUSE: 'house' })
// How far the dam's gates let the reservoir down: still over its shore, most of it down, or all of it in the river.
export const Water = Object.freeze({ HIGH: 'high', ABATED: 'abated', LOW: 'low' })
// The Bible's books the pages come from, in Bible order.
export const BIBLE_BOOKS = ['Gênesis', '1 Pedro']

export const VERSES = {
  'Gênesis 1:3': 'Deus disse: “Haja luz e houve luz”.',
  'Gênesis 1:7': 'Assim Deus fez uma expansão para dividir as águas que estavam acima e as águas que estavam abaixo. E assim aconteceu.',
  'Gênesis 1:9': 'Deus disse: “Ajuntem-se as águas que estão debaixo do céu num só lugar para que apareça a terra seca”. E assim aconteceu.',
  'Gênesis 1:16': 'Deus criou dois grandes luminares: o maior para governar o dia, e o menor para governar a noite. Ele criou as estrelas também.',
  'Gênesis 1:21': 'Assim Deus criou grandes animais marinhos e todos os seres vivos que se movem nas águas, cada um segundo a sua espécie. Deus viu que isso era bom.',
  'Gênesis 1:27': 'Assim Deus criou os seres humanos à sua própria imagem. Ele os criou à imagem de Deus. Ele os criou macho e fêmea',
  'Gênesis 1:31': 'Deus olhou para todas as coisas que havia criado, e sim, tudo estava muito bom. Então houve tarde e manhã, surgindo assim o sexto dia.',
  'Gênesis 2:2': 'Quando chegou o sétimo dia, Deus havia concluído o trabalho que tinha feito e descansou no sétimo dia de toda obra que realizara.',
  'Gênesis 2:7': 'O Senhor Deus moldou o homem, Adão, do pó da terra e soprou em suas narinas o fôlego de vida, e Adão se tornou um ser vivente.',
  'Gênesis 2:8': 'O Senhor plantou um jardim no Éden, na direção do Oriente. Ali ele colocou Adão, o homem que havia criado.',
  'Gênesis 2:9': 'O Senhor Deus fez crescer no jardim todos os tipos de árvores, árvores lindas de se ver e árvores que produziam frutos bons para comer. A árvore da vida estava no meio do jardim, junto à árvore do conhecimento do bem e do mal.',
  'Gênesis 2:16-17': 'O Senhor Deus ordenou à Adão: “Você pode comer livremente do fruto de todas as árvores do jardim, mas da árvore do conhecimento do bem e do mal você não pode comer, porque no dia em que dela comer, certamente morrerá”.',
  'Gênesis 2:23': '“Finalmente!” disse Adão. “Esta é osso dos meus ossos e carne da minha carne. Ela será chamada mulher, porque do homem foi tirada”.',
  'Gênesis 3:3': 'Deus nos disse: ‘Vocês não devem comer dele, nem mesmo tocá-lo, caso contrário vocês morrerão’”',
  'Gênesis 3:4': '“Certamente vocês não morrerão”, disse a serpente à Eva.',
  'Gênesis 3:6': 'Eva viu que o fruto da árvore parecia bom para se comer e era extremamente atrativo; e ela desejou comer dele para que pudesse adquirir sabedoria. Então ela pegou o fruto e comeu, e deu ao seu marido, que estava com ela, e ele comeu também.',
  'Gênesis 3:7': 'Imediatamente eles começaram a ver tudo de modo diferente e perceberam que estavam nus. Então eles costuraram folhas de figueira para se cobrirem.',
  'Gênesis 3:14-15': 'Então o Senhor Deus disse à serpente: “Por causa do que você fez, maldita é mais do que qualquer outro animal. Você rastejará sobre o seu ventre e comerá pó enquanto viver. Farei que você e seus filhos, e a mulher e seus filhos, sejam inimigos. Um dos filhos da mulher vai esmagar a sua cabeça, e você vai ferir o seu calcanhar”.',
  'Gênesis 3:15': 'Farei que você e seus filhos, e a mulher e seus filhos, sejam inimigos. Um dos filhos da mulher vai esmagar a sua cabeça, e você vai ferir o seu calcanhar”.',
  'Gênesis 3:16': 'Ele disse à Eva: “Tornarei a sua gravidez muito difícil, dar à luz será muito doloroso. No entanto, você ainda desejará o seu marido, mas ele terá controle sobre você”.',
  'Gênesis 3:19': 'Você suará muito para cultivar seu alimento até o dia que morrer e voltar à terra. Pois você foi feito do pó e ao pó voltará”.',
  'Gênesis 3:21': 'O Senhor Deus fez roupas para Adão e Eva de peles de animais, e os vestiu.',
  'Gênesis 3:23': 'Então o Senhor Deus os expulsou do Jardim do Éden, e Adão passou a cultivar o solo do qual tinha sido formado.',
  'Gênesis 3:24': 'Depois que os expulsou, o Senhor Deus colocou anjos no lado leste do Jardim do Éden e uma espada flamejante que se movia em todas as direções, para impedir o acesso à árvore da vida.',
  'Gênesis 7:13': 'Esse foi o dia exato em que Noé, sua esposa, seus filhos, Sem, Cão e Jafé, juntamente com suas três esposas, entraram na arca.',
  'Gênesis 8:11': 'Quando ela voltou para ele à noite, trazia no bico uma folha de oliveira recém-colhida, assim Noé entendeu que a maior parte das águas do dilúvio havia baixado sobre terra.',
  'Gênesis 9:13': 'Porei o meu arco-íris nas nuvens, e este será o sinal do meu acordo com vocês e com toda a vida na terra.',
  '1 Pedro 3:19-20': 'E, no Espírito, ele foi e pregou àqueles “aprisionados”, que se recusaram a crer, quando Deus, pacientemente, aguardou, na época de Noé, enquanto a arca estava sendo construída. Apenas poucas pessoas, na verdade, oito, foram salvas “pela água.”',
}

export const quote = (ref) => `${ref}: "${VERSES[ref]}"`

// The elder's notes in the margins. Each joins two pages, in one book or two, that the text itself joins: a quotation, a fulfilment
// or the same image named in both. A link is complete once both its pages are found.
export const LINKS = [
  { id: 'ordem', refs: ['Gênesis 2:16-17', 'Gênesis 3:3'], note: 'A ordem de Deus aparece duas vezes, mas as duas não dizem a mesma coisa.' },
  { id: 'morte', refs: ['Gênesis 2:16-17', 'Gênesis 3:4'], note: 'Duas vozes, um "certamente".' },
  { id: 'po', refs: ['Gênesis 2:7', 'Gênesis 3:19'], note: 'O pó de onde o homem foi formado é o pó para onde ele volta.' },
  { id: 'oito', refs: ['Gênesis 7:13', '1 Pedro 3:19-20'], note: 'Gênesis diz quem entrou na arca. Pedro diz quantos foram salvos.' },
]
// The summary over each page a region lock hides. Stones carry their own title.
export const PAGE_TITLES = {
  'Gênesis 1:31': 'Tudo estava muito bom',
  'Gênesis 2:7': 'O homem moldado do pó',
  'Gênesis 2:23': 'Osso dos meus ossos',
  'Gênesis 2:16-17': 'A ordem de Deus',
  'Gênesis 3:3': 'O que a mulher respondeu',
  'Gênesis 3:4': 'O que a serpente respondeu',
  'Gênesis 3:6': 'Eles comeram do fruto',
  'Gênesis 3:7': 'Folhas de figueira',
  'Gênesis 3:23': 'Expulsos do jardim',
  'Gênesis 7:13': 'Entraram na arca',
  'Gênesis 8:11': 'A folha de oliveira',
  'Gênesis 9:13': 'O arco nas nuvens',
}

export const DONE_LINES = ['Não há mais nada aqui.']
export const ATE_LINES = ['Você comeu do fruto desta árvore.']

// A region lock hides the pages of one portion and a shard of the area's gem. Its pages are the verses it quotes when it
// opens, and they go into the area's book.
const hiding = (portion, refs, lines = []) => ({
  pages: { portion, refs },
  solvedLines: [
    ...lines,
    ...refs.map(quote),
    `O guardião escondeu aqui as páginas de ${portion}, junto com um fragmento de uma gema maior. As páginas foram para o seu caderno.`,
  ],
})
// The area's last lock opens the keeper's house, where the area's gem waits on the table. Opening it tells what happened to the
// keeper after the elder left. The keeper's story is fiction and claims nothing about the Bible.
const keeperHouse = ({ solvedLines, ...lock }, { gem, of = 'da', keeper, opened }) => ({
  ...lock,
  gem,
  keeper,
  solvedLines: [...solvedLines, opened, keeper.fate],
  takenLines: [`Na mesa do guardião, os fragmentos se uniram na gema ${of} ${gem}. Ela tem o seu lugar na estante do caderno.`],
})
// A lock on the house itself takes the shards of the area's region locks, with no question of its own.
const keeperLock = ({ shards, gem, of, missing, keeper }) => keeperHouse({
  needs: shards,
  missingLines: (count) => [...missing, count === 1 ? 'Ainda falta 1 fragmento.' : `Ainda faltam ${count} fragmentos.`],
  solvedLines: [],
}, { gem, of, keeper, opened: 'Os fragmentos se encaixaram na tranca, e a porta da casa do guardião se abriu.' })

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

// Landmarks give puzzles, keyed by their lowercase letter; the uppercase letter marks them opened, and is the door they open
// when the map has one. Letters and reading keys are unique across maps, because what is read and opened is not kept per map.
// Readings are stones the player reads into the notebook. Clues are the things beside a keeper's house that tell who the keeper
// was; examining one keeps it with the keeper in the notebook. A puzzle only starts once its `needs` are
// read (reading keys) or opened (door letters). A landmark without a puzzle type opens when visited with its needs met. ORDER items are listed in the correct order and shuffled
// on screen; every pick is taken in silence and the order is checked once the last item is placed. A SORT puzzle gives each item to
// one of its `groups` and checks them all at once, without saying which is wrong. TYPE items are filled in order by
// typing one of the item's keywords (lowercase, no accents); the slot shows the item once it is right.
// A CHOICE asks once, in the order listed: the first item refuses, and solves the puzzle only when the player has eaten from
// every fruit tree of the map; any other item takes the fruit, which loses what was eaten and puts the player back at the entrance.
// A landmark with `cloud` only opens while every gate of its map is open; until then it says its `clearLines`.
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
      e: { map: MapId.CREATION },
      q: { map: MapId.FALL },
      f: { map: MapId.FLOOD },
      h: unbuilt('ao mercado na boca do vale'),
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
  [MapId.CREATION]: {
    title: 'Criação',
    introLines: ['A trilha sobe até o cume. É noite, e o céu está aberto sobre você.'],
    exitLines: ['Você desceu do cume e voltou ao vale.'],
    shards: ['A', 'B'],
    clues: {
      N: {
        title: 'Um caderno de estrelas',
        text: 'Lauro anotava a lápis cada estrela que via do cume, noite após noite. Na última folha, na letra do ancião: "Leia Gênesis 1."',
      },
      L: {
        title: 'Uma lamparina sem pavio',
        text: 'Está cheia, mas o pavio foi cortado. Num bilhete: "Uma luz aqui em cima se vê do vale todo. Se os chefes virem, eles sobem."',
      },
    },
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
      5: dayStone('quinto', 'Gênesis 1:21', 'Quinto dia. Uns nadam, outros voam.', 'Seres das águas e aves', [
        'peixes', 'peixe', 'aves', 'ave', 'passaros', 'passaro', 'baleias', 'baleia', 'animais', 'animal', 'marinhos', 'marinho', 'seres',
      ]),
      6: dayStone('sexto', 'Gênesis 1:27', 'Sexto dia. Feito do pó, à imagem de quem o fez.', 'Seres humanos', [
        'homem', 'humano', 'humanos', 'humanidade', 'adao', 'mulher', 'animais',
      ]),
      7: dayStone('sétimo', 'Gênesis 2:2', 'Sétimo dia. A obra estava acabada.', 'Descanso', [
        'descansou', 'descansar', 'descansa', 'descanso', 'descansando', 'descansado', 'descansaram', 'descansara', 'repousou', 'repouso',
        'repousar', 'cessou', 'concluiu', 'nada',
      ]),
    },
    puzzles: {
      a: {
        needs: ['1', '2', '3', '4', '5', '6', '7'],
        missingLines: (count) => [
          'Sete pedestais formam um círculo. Na base, uma inscrição: "No princípio..."',
          `Cada pedestal espera a gema de um dia. Ainda faltam ${count}.`,
        ],
        ...hiding('Gênesis 1', ['Gênesis 1:31'], ['As sete gemas encontraram seus lugares.']),
      },
      b: {
        type: PuzzleType.ORDER,
        needs: [],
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
        ...hiding('Gênesis 2', ['Gênesis 2:7', 'Gênesis 2:23']),
      },
      k: keeperLock({
        shards: ['A', 'B'],
        gem: 'Criação',
        missing: ['Uma tranca com dois encaixes fecha a casa do guardião. Ela espera os fragmentos que ele escondeu no cume.'],
        keeper: {
          name: 'Lauro, o pastor do cume',
          fate: 'Atrás da porta, um bilhete: "Na noite em que o ancião saiu, vi a lanterna dele subir até o passo. Escondi as páginas e desci com as ovelhas. Os chefes me revistaram na trilha e não acharam nada."',
        },
      }),
    },
  },
  [MapId.FALL]: {
    title: 'Queda',
    introLines: ['A trilha termina num pomar abandonado.', quote('Gênesis 2:8')],
    exitLines: ['Você deixou o pomar e voltou ao vale.'],
    // The angels explain in the narrator's voice; they say no words of their own.
    expelledLines: [
      'Dois anjos guardam a margem. Eles explicam: Adão e Eva comeram do fruto que Deus tinha proibido, e por causa desse pecado o homem não pode mais voltar ao jardim.',
      quote('Gênesis 3:24'),
    ],
    guardedLines: ['Os anjos não deixam você voltar. A névoa cobre o jardim.'],
    shards: ['C', 'D'],
    clues: {
      P: {
        title: 'Um machado num toco',
        text: 'Cida cortava sozinha a madeira morta do pomar. O machado ficou cravado no toco, com o nome dela no cabo.',
      },
      Q: {
        title: 'Barris de água junto à casa',
        text: 'Todos cheios, já com lodo. Num bilhete: "Queimaram a casa do Joaquim com os livros dentro. Se vierem aqui, as árvores eu salvo."',
      },
    },
    readings: {
      V: { title: 'A árvore da vida', ref: 'Gênesis 2:9' },
      S: { title: 'O que foi dito à serpente', ref: 'Gênesis 3:14-15' },
      M: { title: 'O que foi dito à mulher', ref: 'Gênesis 3:16' },
      H: { title: 'O que foi dito ao homem', ref: 'Gênesis 3:19' },
    },
    puzzles: {
      c: {
        type: PuzzleType.CHOICE,
        needs: [],
        // The serpent says only its own words, from Gênesis 3:1 and 3:4.
        introLines: [
          'A árvore do conhecimento do bem e do mal.',
          'A serpente: "Deus realmente disse que vocês não podem comer o fruto de algumas árvores do jardim?"',
          'A serpente: "Certamente vocês não morrerão"',
        ],
        prompt: 'Comer do fruto?',
        items: ['Não', 'Sim'],
        earlyLines: ['Você não comeu.', 'As outras árvores do pomar ainda têm fruto.'],
        fallLines: [
          'Você comeu do fruto.',
          quote('Gênesis 3:6'),
          quote('Gênesis 3:7'),
          'O que você tinha comido das outras árvores se perdeu. Você está de volta à entrada do pomar.',
        ],
        // Refusing gives the command itself, so the player reads it after living it.
        ...hiding('Gênesis 2:16 a 3:13', ['Gênesis 2:16-17', 'Gênesis 3:3', 'Gênesis 3:4', 'Gênesis 3:6', 'Gênesis 3:7'], [
          'Você comeu de todas as outras árvores e não comeu desta.',
          'Junto à árvore estavam a ordem de Deus e o relato do que Adão e Eva fizeram.',
        ]),
      },
      d: keeperHouse({
        type: PuzzleType.SORT,
        needs: ['S', 'M', 'H'],
        missingLines: (count) => ['Uma pedra rachada pergunta o que foi dito a cada um.', `Você ainda não conhece ${count} das respostas.`],
        prompt: 'A quem foi dita cada sentença de Gênesis 3:14-19?',
        introLines: ['Uma pedra rachada pergunta: o que foi dito a cada um?'],
        items: [
          'Rastejará sobre o ventre.',
          'Comerá pó enquanto viver.',
          'Dar à luz será muito doloroso.',
          'Ainda desejará o marido.',
          'Suará muito para cultivar o alimento.',
          'Voltará ao pó.',
        ],
        groups: [
          { name: 'serpente', answers: [0, 1] },
          { name: 'mulher', answers: [2, 3] },
          { name: 'homem', answers: [4, 5] },
        ],
        // After its readings, the stone asks for the orchard's links, complete on the notebook's board.
        links: ['ordem', 'morte', 'po'],
        unlinkedLines: (count) => [
          'A pedra rachada não responde. O ancião ligou páginas do pomar a outras, e o quadro do caderno ainda não tem todas.',
          count === 1 ? 'Ainda falta 1 ligação.' : `Ainda faltam ${count} ligações.`,
        ],
        ...hiding('Gênesis 3:14-24', ['Gênesis 3:23']),
      }, {
        gem: 'Queda',
        keeper: {
          name: 'Cida, a dona do pomar',
          fate: 'Preso na porta, um bilhete: "O ancião passou aqui na última noite, a caminho do passo. Dias depois os chefes vieram com tochas e não acharam livro nenhum. Fui morar com minha filha, do outro lado do vale."',
        },
        opened: 'A porta da casa da guardiã se abriu.',
      }),
    },
  },
  [MapId.FLOOD]: {
    title: 'Dilúvio',
    introLines: ['A trilha desce até uma vila de pescadores, abaixo de uma represa. A água da represa cobre a margem do outro lado.'],
    exitLines: ['Você deixou a vila e voltou ao vale.'],
    // What the reservoir does once a gate turns. The keeper's carving points to the chapter where the waters go down.
    gateLines: { opened: 'Você girou a roda, e a comporta se abriu.', closed: 'Você girou a roda, e a comporta se fechou.' },
    waterLines: {
      [Water.HIGH]: ['A represa ainda cobre a margem.', 'Na comporta, o guardião entalhou: "Gênesis 8."'],
      [Water.ABATED]: ['A água da represa baixou, e a margem secou. O vau do rio continua seco.'],
      [Water.LOW]: ['A represa baixou toda, mas a água desceu pelo rio e cobriu o vau.', 'Na comporta, o guardião entalhou: "Gênesis 8."'],
    },
    shards: ['U', 'X', 'Z'],
    clues: {
      E: {
        title: 'Uma rede remendada',
        text: 'Tião pescava na represa desde menino. A rede tem mais remendo do que fio, e ele nunca quis outra.',
      },
      I: {
        title: 'Um barco virado',
        text: 'O fundo foi furado de propósito. Num bilhete: "Barco que boia, os chefes revistam. Barco furado ninguém olha."',
      },
    },
    readings: {
      G: { title: 'O bilhete do guardião', ref: '1 Pedro 3:19-20' },
    },
    puzzles: {
      // Reachable only over the reservoir's bed and the river's ford, so only once most of the water is down.
      u: { needs: [], ...hiding('Gênesis 7', ['Gênesis 7:13'], ['Com a margem seca, a porta do galpão de barcos ficou à vista.']) },
      w: {
        needs: ['U'],
        missingLines: () => ['Você soltou a pomba. Ela voltou sem nada: não achou onde pousar.'],
        solvedLines: ['Você soltou a pomba. Ela voltou com uma folha de oliveira no bico.'],
      },
      x: {
        needs: ['W'],
        missingLines: () => ['Uma oliveira velha na margem. No tronco, o guardião entalhou uma pomba.'],
        ...hiding('Gênesis 8', ['Gênesis 8:11'], ['É a oliveira de onde a pomba colheu a folha.']),
      },
      // Opens only in the cloud the open gates throw up.
      z: {
        needs: [],
        cloud: true,
        clearLines: ['Uma pedra com um arco entalhado. Embaixo, na letra do guardião: "Gênesis 9:13."'],
        ...hiding('Gênesis 9', ['Gênesis 9:13'], ['As três comportas abertas levantam uma nuvem de água, e um arco-íris aparece na nuvem.']),
      },
      j: {
        ...keeperLock({
          shards: ['U', 'X', 'Z'],
          gem: 'Dilúvio',
          of: 'do',
          missing: ['Uma tranca com três encaixes fecha a casa do guardião. Ela espera os fragmentos que ele escondeu na vila.'],
          keeper: {
            name: 'Tião, o pescador da represa',
            fate: 'Atrás da porta, um bilhete: "Quando os chefes vieram, abri as comportas e o caminho sumiu debaixo d\'água. Eles voltaram sem nada. Desci o rio no dia seguinte e não voltei."',
          },
        }),
        links: ['oito'],
        unlinkedLines: () => ['Os fragmentos se encaixaram, mas a tranca não gira. O ancião ligou duas páginas desta vila, e o quadro do caderno ainda não tem a ligação.'],
      },
    },
  },
  // The room inside every house. It has no stones and no gem slot of its own.
  [MapId.HOUSE]: { title: 'Casa', readings: {}, puzzles: {}, shards: [] },
}
