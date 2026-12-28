import { Sorteio } from "./contas";
import { aberta, blocoDe, escolha, folhaDeLingua, q, sobre } from "./linguagem";
import type { Bloco, Folha, Questao, Semana } from "./tipos";

/** Na repetição, as questões de cada bloco mudam de ordem para a criança não decorar a posição. */
const emOutraOrdem = (id: string, blocos: Bloco[]) => (versao: number) =>
  versao === 1 ? blocos : blocos.map((b, i) => ({ ...b, questoes: new Sorteio(`${id}:${versao}:${i}`).embaralhar(b.questoes) }));

/** `lista` traz as 10 palavras; as 5 primeiras são traduzidas e as 5 últimas completam frases. */
function vocabulario(semana: number, tema: string, lista: [ingles: string, portugues: string][], frases: Questao[]): Folha {
  const assunto = `vocabulario-${semana}`;
  const blocos: Bloco[] = [
    {
      ...blocoDe(assunto, "Escreva em inglês", undefined, ...lista.slice(0, 5).map(([en, pt]) => q(`${pt}: ____________________`, en))),
      texto: { titulo: "Palavras da semana", paragrafos: [lista.map(([en, pt]) => `${en} = ${pt}`).join(";  ") + "."] },
    },
    blocoDe(assunto, "Complete com as outras cinco palavras da lista", undefined, ...frases),
  ];
  return {
    ...folhaDeLingua("ingles", semana, "a", blocos), blocos: emOutraOrdem(`i${semana}-a`, blocos),
    dia: "Segunda", titulo: `Vocabulário: ${tema}`, meta: [6, 10], precisaoMinima: 0.9,
    dica: "Leia a lista em voz alta duas vezes. Cubra com um papel para fazer a primeira parte; na segunda, pode olhar.",
  };
}

function gramatica(semana: number, titulo: string, dica: string, blocos: Bloco[]): Folha {
  return {
    ...folhaDeLingua("ingles", semana, "b", blocos), blocos: emOutraOrdem(`i${semana}-b`, blocos),
    dia: "Quarta", titulo, dica, meta: [6, 10], precisaoMinima: 0.9,
  };
}

function leitura(semana: number, titulo: string, paragrafos: string[], ajuda: string, questoes: Questao[]): Folha {
  return {
    ...folhaDeLingua("ingles", semana, "c", [{ colunas: 1, texto: { titulo, paragrafos: [...paragrafos, `Ajuda: ${ajuda}.`] }, questoes: sobre("leitura-en", questoes) }]),
    dia: "Sexta", titulo: `Leitura: ${titulo}`, meta: [8, 12], precisaoMinima: 0.8,
    dica: "Leia uma vez sem parar, para entender o geral. Na segunda leitura, procure as respostas.",
  };
}

const negativa = (frase: string, longa: string, curta: string): Questao => ({ enunciado: frase, resposta: `${longa} (ou ${curta})`, linhas: 1 });
const reescrita = (frase: string, resposta: string): Questao => ({ enunciado: frase, resposta, linhas: 1 });

export const ingles: Semana[] = [
  {
    numero: 1, materia: "ingles", titulo: "Eu me apresento", objetivo: "Dizer nome, idade e origem com o verbo to be.",
    folhas: [
      vocabulario(1, "apresentação",
        [["friend", "amigo ou amiga"], ["school", "escola"], ["city", "cidade"], ["country", "país"], ["teacher", "professor ou professora"],
          ["hello", "olá"], ["name", "nome"], ["student", "estudante"], ["from", "de (origem)"], ["old", "velho (usado para idade)"]],
        [q("____________! I am Leo.", "Hello"), q("My ____________ is Anna.", "name"), q("I am a ____________ at Green School.", "student"),
          q("I am ____________ Brazil.", "from"), q("How ____________ are you? I am eleven.", "old")]),
      gramatica(1, "Verbo to be: am, is, are", "I am. He, she e it: is. You, we e they: are.", [
        blocoDe("to-be", "Complete com am, is ou are", undefined,
          q("I ________ eleven years old.", "am"), q("She ________ my sister.", "is"), q("They ________ from Recife.", "are"),
          q("We ________ students.", "are"), q("My teacher ________ funny.", "is"), q("The books ________ new.", "are")),
        blocoDe("to-be-frases", "Passe para a negativa", undefined,
          negativa("He is tired.", "He is not tired.", "He isn't tired."), negativa("We are late.", "We are not late.", "We aren't late.")),
        blocoDe("to-be-frases", "Transforme em pergunta", undefined,
          reescrita("She is from Canada.", "Is she from Canada?"), reescrita("They are friends.", "Are they friends?")),
      ]),
      leitura(1, "Hi, I'm Maya!", [
        "Hi! My name is Maya and I am twelve years old. I am from Manaus, a big city in Brazil. I am a student at River School. My best friend is Ben. He is eleven and he is from Canada.",
        "Ben is new at school and his Portuguese is not very good. I help Ben with Portuguese, and he helps me with English. We are a good team!",
      ], "best friend = melhor amigo; help = ajudar; team = time", [
        aberta("Quantos anos tem a Maya e de que cidade ela é?", "Doze anos; é de Manaus.", 1),
        aberta("De onde é o Ben?", "Do Canadá.", 1),
        aberta("Por que a Maya diz que eles são um bom time?", "Porque um ajuda o outro: ela com o português, ele com o inglês."),
        escolha("Quem é mais velho?", ["Ben.", "Maya.", "Os dois têm a mesma idade.", "O texto não diz."], "b"),
        aberta("Copie a frase em inglês que mostra que o Ben chegou há pouco tempo.", "Ben is new at school (and his Portuguese is not very good).", 1),
      ]),
    ],
  },
  {
    numero: 2, materia: "ingles", titulo: "Minha família", objetivo: "Falar da família com have, has e os possessivos.",
    folhas: [
      vocabulario(2, "família",
        [["mother", "mãe"], ["father", "pai"], ["brother", "irmão"], ["grandmother", "avó"], ["aunt", "tia"],
          ["sister", "irmã"], ["uncle", "tio"], ["cousin", "primo ou prima"], ["baby", "bebê"], ["tall", "alto"]],
        [q("My parents have two daughters: me and Ana. Ana is my ____________.", "sister"), q("My mother's brother is my ____________.", "uncle"),
          q("My uncle's son is my ____________.", "cousin"), q("The ____________ is six months old.", "baby"),
          q("My father can touch the ceiling. He is very ____________.", "tall")]),
      gramatica(2, "Possessivos, have e has", "Dele: his. Dela: her. Nosso: our. Deles: their. He, she e it usam has.", [
        blocoDe("possessivos", "Complete com My, His, Her, Our ou Their", undefined,
          q("Paulo has a dog. ________ dog is big.", "His"), q("Julia has a bike. ________ bike is red.", "Her"),
          q("We have a house. ________ house is small.", "Our"), q("My cousins have a cat. ________ cat is black.", "Their"),
          q("I have a brother. ________ brother is five.", "My")),
        blocoDe("have-has", "Complete com have ou has", undefined,
          q("I ________ two sisters.", "have"), q("She ________ a new phone.", "has"), q("We ________ a big family.", "have"),
          q("My uncle ________ a blue car.", "has"), q("They ________ three cats.", "have")),
      ]),
      leitura(2, "A photo of my family", [
        "This is a photo of my family at the beach. The tall man is my father. His name is Carlos. The woman with the yellow hat is my mother, Rita. My brother Davi is next to her. He is only four and he has a red ball.",
        "My grandmother is not in the photo. Where is she? She has the camera! She loves photos, but she is never in them.",
      ], "beach = praia; hat = chapéu; next to = ao lado de; never = nunca", [
        aberta("Onde a família está?", "Na praia.", 1),
        aberta("Como dá para reconhecer a mãe na foto?", "Ela está de chapéu amarelo.", 1),
        aberta("Por que a avó não aparece na foto?", "Porque é ela quem está com a câmera, tirando a foto."),
        escolha("De quem é a bola vermelha?", ["Do pai.", "Da mãe.", "Do Davi.", "Da avó."], "c"),
        aberta("Copie do texto a palavra em inglês que descreve o pai.", "tall", 1),
      ]),
    ],
  },
  {
    numero: 3, materia: "ingles", titulo: "Minha rotina", objetivo: "Contar o que se faz todo dia com o presente simples.",
    folhas: [
      vocabulario(3, "rotina",
        [["morning", "manhã"], ["afternoon", "tarde"], ["lunch", "almoço"], ["dinner", "jantar"], ["homework", "lição de casa"],
          ["wake up", "acordar"], ["breakfast", "café da manhã"], ["sleep", "dormir"], ["night", "noite"], ["every day", "todo dia"]],
        [q("I ____________ at six o'clock. Then I get dressed.", "wake up"), q("I eat bread and fruit for ____________ before school.", "breakfast"),
          q("I am very tired. I want to ____________.", "sleep"), q("The sky is dark at ____________.", "night"),
          q("I brush my teeth ____________, from Monday to Sunday.", "every day")]),
      gramatica(3, "Presente simples", "Com he, she e it, o verbo ganha s: she works. Na negativa, he, she e it usam doesn't e o verbo perde o s.", [
        blocoDe("presente-simples", "Escolha a forma certa", undefined,
          q("She ________ to school by bus. (go / goes)", "goes"), q("I ________ milk in the morning. (drink / drinks)", "drink"),
          q("My father ________ at a bank. (work / works)", "works"), q("We ________ football on Sunday. (play / plays)", "play"),
          q("The class ________ at seven. (start / starts)", "starts")),
        blocoDe("dont-doesnt", "Complete com don't ou doesn't", undefined,
          q("I ________ like coffee.", "don't"), q("He ________ live here.", "doesn't"), q("They ________ study at night.", "don't"),
          q("Lucy ________ eat meat.", "doesn't"), q("We ________ have class on Saturday.", "don't")),
      ]),
      leitura(3, "Tom's Monday", [
        "Tom doesn't like Mondays. He wakes up at six o'clock, but his bed is warm and he wants to sleep. He eats breakfast fast and runs to the bus. School starts at seven. In the afternoon he does his homework and walks the dog.",
        "But Monday night is different. His grandfather comes for dinner and tells funny stories about the past. When Tom goes to bed, he thinks: \"Mondays are not so bad\".",
      ], "warm = quentinha; walk the dog = passear com o cachorro; stories = histórias; bad = ruim", [
        aberta("A que horas o Tom acorda e a que horas começa a escola?", "Acorda às seis; a escola começa às sete.", 1),
        aberta("O que ele faz à tarde?", "Faz a lição de casa e passeia com o cachorro.", 1),
        aberta("O que faz o Tom mudar de ideia sobre a segunda-feira?", "A visita do avô, que janta com ele e conta histórias engraçadas."),
        escolha("De manhã, o Tom está:", ["Com pressa e com sono.", "Doente.", "Animado para a aula.", "Bravo com o avô."], "a"),
        aberta("Copie do texto a frase em inglês que mostra que o Tom mudou de ideia.", "Mondays are not so bad.", 1),
      ]),
    ],
  },
  {
    numero: 4, materia: "ingles", titulo: "Comida e bebida", objetivo: "Pedir comida e dizer o que há, com a, an, there is e there are.",
    folhas: [
      vocabulario(4, "comida",
        [["rice", "arroz"], ["beans", "feijão"], ["chicken", "frango"], ["milk", "leite"], ["apple", "maçã"],
          ["bread", "pão"], ["egg", "ovo"], ["water", "água"], ["juice", "suco"], ["hungry", "com fome"]],
        [q("I make toast with ____________.", "bread"), q("A hen lays an ____________ almost every day.", "egg"), q("Fish live in ____________.", "water"),
          q("Orange ____________ is sweet.", "juice"), q("I want my lunch now! I am very ____________.", "hungry")]),
      gramatica(4, "A, an, there is, there are", "An vem antes de som de vogal: an apple. There is é para um só, ou para o que não se conta, como milk.", [
        blocoDe("a-an", "Complete com a ou an", undefined,
          q("I eat ________ apple every day.", "an"), q("She has ________ banana.", "a"), q("He wants ________ egg.", "an"),
          q("This is ________ orange.", "an"), q("I have ________ carrot.", "a")),
        blocoDe("there-is", "Complete com is ou are", undefined,
          q("There ________ milk in the fridge.", "is"), q("There ________ two eggs on the table.", "are"), q("There ________ a sandwich in my bag.", "is"),
          q("There ________ many bananas in the box.", "are"), q("There ________ an apple for you.", "is")),
      ]),
      leitura(4, "At the snack bar", [
        "Lily and Sam are at the snack bar. They have ten dollars. Lily is hungry. She wants a chicken sandwich and an orange juice. Sam is not hungry, but he is thirsty. He wants water.",
        "A sandwich is five dollars, a juice is three dollars and a water is one dollar. Lily pays, and there is one dollar left. Sam looks at the cookies. A cookie is one dollar. \"Now I am hungry!\" he says.",
      ], "thirsty = com sede; pay = pagar; left = que sobrou; cookie = biscoito", [
        aberta("O que a Lily pede?", "Um sanduíche de frango e um suco de laranja.", 1),
        aberta("Por que, no começo, o Sam pede só água?", "Porque ele está com sede, mas não com fome.", 1),
        aberta("Quanto custou o pedido dos dois? Mostre a conta.", "5 + 3 + 1 = 9 dólares."),
        escolha("No final, o Sam pode comprar o biscoito?", ["Não, falta um dólar.", "Sim, com o dólar que sobrou.", "Não, os biscoitos acabaram.", "Sim, e ainda sobra troco."], "b"),
        aberta("Copie do texto a palavra em inglês que significa \"com sede\".", "thirsty", 1),
      ]),
    ],
  },
  {
    numero: 5, materia: "ingles", titulo: "Pela cidade", objetivo: "Dizer onde ficam os lugares e entender um caminho.",
    folhas: [
      vocabulario(5, "cidade",
        [["library", "biblioteca"], ["bakery", "padaria"], ["street", "rua"], ["drugstore", "farmácia"], ["turn right", "vire à direita"],
          ["park", "parque"], ["supermarket", "supermercado"], ["bus stop", "ponto de ônibus"], ["near", "perto de"], ["turn left", "vire à esquerda"]],
        [q("There are trees and a lake in the ____________.", "park"), q("We buy rice, milk and soap at the ____________.", "supermarket"),
          q("I wait for the bus at the ____________.", "bus stop"), q("My school is ____________ my house. I walk for two minutes.", "near"),
          q("Don't turn right. Please, ____________.", "turn left")]),
      gramatica(5, "Onde está? E ordens com don't", "In: dentro. On: em cima. Under: embaixo. Next to: ao lado. Between: entre. Behind: atrás.", [
        blocoDe("preposicoes", "Complete com a preposição em inglês", undefined,
          q("The cat is ____________ the table. (embaixo)", "under"), q("The keys are ____________ the box. (dentro)", "in"),
          q("The book is ____________ the desk. (em cima)", "on"), q("The bank is ____________ the park. (ao lado)", "next to"),
          q("The bakery is ____________ the bank and the school. (entre)", "between"), q("The dog is ____________ the door. (atrás)", "behind")),
        blocoDe("ordens", "Passe a ordem para a negativa", undefined,
          negativa("Run here.", "Do not run here.", "Don't run here."), negativa("Cross the street now.", "Do not cross the street now.", "Don't cross the street now."),
          negativa("Turn right.", "Do not turn right.", "Don't turn right."), negativa("Open the window.", "Do not open the window.", "Don't open the window.")),
      ]),
      leitura(5, "How to get to the library", [
        "Hi, Nina! The new library is great. It is easy to get there from school. Go straight on Rose Street and turn left at the bakery. Walk past the park. The library is a white building between the bank and the drugstore. It opens at nine and closes at five.",
        "Please, don't come on Sunday. It is closed! See you on Saturday at ten, near the door. Love, Emma",
      ], "straight = reto; walk past = passe por; building = prédio; closed = fechada", [
        aberta("Onde a Nina deve virar à esquerda?", "Na padaria.", 1),
        aberta("Entre quais lugares fica a biblioteca?", "Entre o banco e a farmácia.", 1),
        aberta("A Nina pode ir às seis da tarde? Por quê?", "Não, porque a biblioteca fecha às cinco."),
        escolha("Este texto é:", ["Uma notícia de jornal.", "Uma receita.", "Um recado para uma amiga.", "Uma propaganda."], "c"),
        aberta("Quando e onde as duas vão se encontrar?", "No sábado, às dez, perto da porta da biblioteca.", 1),
      ]),
    ],
  },
  {
    numero: 6, materia: "ingles", titulo: "Animais", objetivo: "Dizer o que cada um consegue fazer e o que está acontecendo agora.",
    folhas: [
      vocabulario(6, "animais",
        [["horse", "cavalo"], ["rabbit", "coelho"], ["monkey", "macaco"], ["cow", "vaca"], ["turtle", "tartaruga"],
          ["bird", "pássaro"], ["fish", "peixe"], ["fly", "voar"], ["swim", "nadar"], ["fast", "rápido"]],
        [q("A ____________ has two wings and two legs.", "bird"), q("A ____________ lives in water and has no legs.", "fish"),
          q("An airplane can ____________ in the sky.", "fly"), q("Dolphins can ____________ in the sea.", "swim"),
          q("A turtle is slow. A horse is ____________.", "fast")]),
      gramatica(6, "Can, can't e o presente contínuo", "Depois de can, o verbo não muda. Para o que acontece agora: am, is ou are + verbo com ing.", [
        blocoDe("can", "Complete com can ou can't", undefined,
          q("An eagle ________ fly.", "can"), q("A dog ________ read.", "can't"), q("Fish ________ swim.", "can"),
          q("A cow ________ drive a car.", "can't"), q("A monkey ________ climb trees.", "can")),
        blocoDe("presente-continuo", "Escreva o verbo no presente contínuo", "Exemplo: She ____ (eat) now. Resposta: is eating.",
          q("Look! The bird ________________ (sing).", "is singing"), q("The children ________________ (play) now.", "are playing"),
          q("I ________________ (read) a book now.", "am reading"), q("My mother ________________ (cook) now.", "is cooking"),
          q("We ________________ (run) in the park now.", "are running")),
      ]),
      leitura(6, "The sea turtle", [
        "Sea turtles live in the ocean, but they are not fish. They can swim very well, but they can't breathe under water. They come up for air. On land they are slow and heavy.",
        "At night, the mother turtle goes to the beach. She makes a hole in the sand and puts about one hundred eggs in it. Then she goes back to the sea. After two months, the baby turtles come out and run to the water. Many birds and crabs are waiting for them, so the babies need to be fast.",
      ], "breathe = respirar; heavy = pesada; hole = buraco; sand = areia; crab = caranguejo", [
        aberta("Por que as tartarugas sobem até a superfície?", "Para respirar, porque não conseguem respirar embaixo da água.", 1),
        aberta("O que a mãe faz na praia, à noite?", "Faz um buraco na areia, põe cerca de cem ovos e volta para o mar."),
        aberta("Por que os filhotes precisam ser rápidos?", "Porque pássaros e caranguejos esperam por eles."),
        escolha("Segundo o texto, na areia a tartaruga adulta é:", ["Rápida e leve.", "Lenta e pesada.", "Perigosa.", "Menor que um caranguejo."], "b"),
        aberta("Copie do texto a frase em inglês que diz que a tartaruga nada bem.", "They can swim very well.", 1),
      ]),
    ],
  },
];
