import type { Questao } from "./tipos";

/**
 * Questões extras de Português e Inglês, usadas só nas folhas de retomada.
 * Aqui, ao contrário de Matemática, não há como sortear números: para variar mais, acrescente frases no fim das listas.
 * Mudar a ordem ou apagar frases muda as retomadas já impressas.
 */
const pares = (...itens: [enunciado: string, resposta: string][]): Questao[] =>
  itens.map(([enunciado, resposta]) => ({ enunciado, resposta }));
const escritas = (...itens: [enunciado: string, resposta: string][]): Questao[] =>
  pares(...itens).map((q) => ({ ...q, linhas: 1 }));

export const extras: Record<string, Questao[]> = {
  "mas-mais": pares(
    ["Queria sair, ________ começou a chover.", "mas"], ["Coloque ________ água na jarra, por favor.", "mais"],
    ["O filme é longo, ________ muito divertido.", "mas"], ["Hoje fez ________ calor do que ontem.", "mais"],
    ["Ele é o aluno ________ alto da turma.", "mais"], ["Procurei a chave, ________ não achei.", "mas"],
    ["Dois ________ dois são quatro.", "mais"], ["A sopa está quente, ________ gostosa.", "mas"]),
  porques: pares(
    ["Levei o casaco ________ fazia frio.", "porque"], ["________ o ônibus atrasou hoje?", "Por que"],
    ["Ele faltou ontem ________?", "por quê"], ["Quero saber o ________ dessa bagunça.", "porquê"],
    ["Ela sorriu ________ ganhou um presente.", "porque"], ["________ as folhas caem no outono?", "Por que"],
    ["Você parou de tocar violão ________?", "por quê"], ["Ninguém explicou o ________ do atraso.", "porquê"]),
  "mal-mau": pares(
    ["Dormi ________ por causa do barulho.", "mal"], ["Não é um ________ filme, só é comprido.", "mau"],
    ["Ele se sentiu ________ depois do almoço.", "mal"], ["O ________ tempo cancelou o passeio.", "mau"],
    ["A letra saiu ________ porque escrevi com pressa.", "mal"], ["Deixar tudo para depois é um ________ hábito.", "mau"],
    ["O móvel foi ________ montado e ficou torto.", "mal"], ["Foi um ________ negócio trocar a bicicleta.", "mau"]),
  "a-ha": pares(
    ["Moro nesta rua ________ cinco anos.", "há"], ["A festa será daqui ________ dois dias.", "a"],
    ["________ três livros em cima da mesa.", "Há"], ["Estamos ________ dez minutos da escola.", "a"],
    ["Ela saiu ________ meia hora e ainda não voltou.", "há"], ["Daqui ________ um mês começam as férias.", "a"],
    ["Não chove ________ muitos dias.", "há"], ["A praia fica ________ dois quilômetros daqui.", "a"]),
  "onde-aonde": pares(
    ["________ fica a biblioteca?", "Onde"], ["________ você quer ir no domingo?", "Aonde"],
    ["A cidade ________ nasci é pequena.", "onde"], ["Não sei ________ eles foram depois da aula.", "aonde"],
    ["________ está o meu casaco?", "Onde"], ["________ essa estrada nos leva?", "Aonde"],
    ["O armário ________ guardo os jogos está cheio.", "onde"], ["Diga ________ você vai antes de sair.", "aonde"]),
  "s-z-c": pares(
    ["be___erro (filhote da vaca)", "bezerro"], ["pá___aro", "pássaro"], ["cora___ão", "coração"], ["bele___a", "beleza"],
    ["me___a (móvel)", "mesa"], ["o___o (parte do esqueleto)", "osso"], ["pregui___a", "preguiça"], ["pobre___a", "pobreza"]),
  "traz-tras": pares(
    ["Todo mês, minha avó ________ bolo de milho.", "traz"], ["A bola passou por ________ do gol.", "trás"],
    ["O carteiro ________ as cartas de manhã.", "traz"], ["Dê dois passos para ________.", "trás"],
    ["Quem ________ o lanche hoje é o Pedro.", "traz"], ["O quintal fica por ________ da casa.", "trás"],
    ["O vento ________ o cheiro da padaria.", "traz"], ["Sente no banco de ________ do carro.", "trás"]),
  "sessao-secao": pares(
    ["Compramos entradas para a ________ das sete no cinema.", "sessão"], ["As maçãs estão na ________ de frutas do mercado.", "seção"],
    ["O autor fez uma ________ de autógrafos.", "sessão"], ["Procure os tênis na ________ de esportes da loja.", "seção"],
    ["A ________ de fotos durou uma hora.", "sessão"], ["Li uma piada na ________ de humor da revista.", "seção"],
    ["Ele faz uma ________ de fisioterapia por semana.", "sessão"], ["Meu tio trabalha na ________ de brinquedos da loja.", "seção"]),
  acento: pares(
    ["musica (som): ________________", "música"], ["cafe: ________________", "café"], ["onibus: ________________", "ônibus"], ["dificil: ________________", "difícil"],
    ["medico (doutor): ________________", "médico"], ["agua: ________________", "água"], ["arvore: ________________", "árvore"], ["heroi: ________________", "herói"]),
  "acento-diferencial": pares(
    ["O céu ________ azul. (é / e)", "é"], ["Trouxe lápis ________ caderno. (é / e)", "e"],
    ["Ela ________ dois gatos. (tem / têm)", "tem"], ["As crianças ________ aula de música. (tem / têm)", "têm"],
    ["Hoje você ________ sair mais cedo. (pode / pôde)", "pode"], ["Na semana passada ele não ________ viajar. (pode / pôde)", "pôde"],
    ["Passei ________ aquela ponte. (por / pôr)", "por"], ["Ajude a ________ a mesa do jantar. (por / pôr)", "pôr"]),
  concordancia: pares(
    ["Os cachorros ________ no quintal. (dorme / dormem)", "dormem"], ["A equipe ________ o jogo. (venceu / venceram)", "venceu"],
    ["Nós ________ a lição juntos. (fez / fizemos)", "fizemos"], ["________ duas folhas para terminar. (Falta / Faltam)", "Faltam"],
    ["A gente ________ de bicicleta. (vai / vamos)", "vai"], ["Ontem ________ três acidentes na estrada. (houve / houveram)", "houve"],
    ["As ruas do bairro ________ limpas. (está / estão)", "estão"], ["Meu irmão e eu ________ cedo. (acordou / acordamos)", "acordamos"]),
  virgula: escritas(
    ["Na feira havia banana uva manga e melão.", "Na feira havia banana, uva, manga e melão."], ["Ana feche a porta.", "Ana, feche a porta."],
    ["Não eu ainda não almocei.", "Não, eu ainda não almocei."], ["Brasília capital do Brasil fica no Centro-Oeste.", "Brasília, capital do Brasil, fica no Centro-Oeste."],
    ["Gosto de ler correr desenhar e nadar.", "Gosto de ler, correr, desenhar e nadar."], ["Crianças o lanche está pronto!", "Crianças, o lanche está pronto!"],
    ["Meu cachorro o Bidu adora correr.", "Meu cachorro, o Bidu, adora correr."], ["Sim nós vamos à festa.", "Sim, nós vamos à festa."]),

  "to-be": pares(
    ["You ________ very kind.", "are"], ["I ________ at home now.", "am"], ["The dog ________ hungry.", "is"], ["My parents ________ at work.", "are"],
    ["It ________ a sunny day.", "is"], ["Ana and I ________ good friends.", "are"], ["He ________ my cousin.", "is"], ["I ________ happy today.", "am"]),
  "to-be-frases": escritas(
    ["Negativa: I am tired.", "I am not tired. (ou I'm not tired.)"], ["Negativa: She is at school.", "She is not at school. (ou She isn't at school.)"],
    ["Negativa: They are brothers.", "They are not brothers. (ou They aren't brothers.)"], ["Negativa: The test is easy.", "The test is not easy. (ou The test isn't easy.)"],
    ["Negativa: You are late.", "You are not late. (ou You aren't late.)"], ["Pergunta: He is your teacher.", "Is he your teacher?"],
    ["Pergunta: They are from Brazil.", "Are they from Brazil?"], ["Pergunta: The shop is open.", "Is the shop open?"],
    ["Pergunta: You are ready.", "Are you ready?"], ["Pergunta: Lucy is at home.", "Is Lucy at home?"]),
  possessivos: pares(
    ["Lucas has a sister. ________ sister is seven.", "His"], ["Maria has a new bag. ________ bag is green.", "Her"],
    ["I have a cat. ________ cat is white.", "My"], ["We have a teacher. ________ teacher is nice.", "Our"],
    ["The boys have a ball. ________ ball is new.", "Their"], ["My mother has a car. ________ car is old.", "Her"],
    ["My father has a hat. ________ hat is brown.", "His"], ["My grandparents have a farm. ________ farm is big.", "Their"]),
  "have-has": pares(
    ["You ________ a nice house.", "have"], ["My sister ________ long hair.", "has"], ["The dog ________ a red ball.", "has"], ["I ________ English on Friday.", "have"],
    ["Ben ________ a brother.", "has"], ["My friends ________ bikes.", "have"], ["The house ________ a garden.", "has"], ["We ________ a test today.", "have"]),
  "presente-simples": pares(
    ["Ana ________ books at night. (read / reads)", "reads"], ["They ________ in Curitiba. (live / lives)", "live"],
    ["My mother ________ dinner. (make / makes)", "makes"], ["I ________ my homework in the afternoon. (do / does)", "do"],
    ["The dog ________ in the garden. (sleep / sleeps)", "sleeps"], ["You ________ English very well. (speak / speaks)", "speak"],
    ["He ________ his teeth after lunch. (brush / brushes)", "brushes"], ["My cousins ________ music. (like / likes)", "like"]),
  "dont-doesnt": pares(
    ["She ________ like fish.", "doesn't"], ["I ________ watch TV in the morning.", "don't"], ["My brother ________ drink milk.", "doesn't"], ["You ________ need a coat today.", "don't"],
    ["The shop ________ open on Sunday.", "doesn't"], ["My friends ________ play tennis.", "don't"], ["Paul ________ have a dog.", "doesn't"], ["Cats ________ like water.", "don't"]),
  "a-an": pares(
    ["It is ________ old house.", "an"], ["I need ________ pencil.", "a"], ["She has ________ umbrella.", "an"], ["He is ________ student.", "a"],
    ["There is ________ elephant at the zoo.", "an"], ["We have ________ dog.", "a"], ["I want ________ ice cream.", "an"], ["This is ________ red car.", "a"]),
  "there-is": pares(
    ["There ________ a cat on the sofa.", "is"], ["There ________ five books in my bag.", "are"], ["There ________ water in the glass.", "is"], ["There ________ two parks in my city.", "are"],
    ["There ________ a new student in class.", "is"], ["There ________ many people here.", "are"], ["There ________ rice for lunch.", "is"], ["There ________ three chairs in the room.", "are"]),
  preposicoes: pares(
    ["The ball is ____________ the bed. (embaixo)", "under"], ["The milk is ____________ the fridge. (dentro)", "in"], ["The phone is ____________ the table. (em cima)", "on"], ["The school is ____________ the library. (ao lado)", "next to"],
    ["I sit ____________ Ana and Leo. (entre)", "between"], ["The garden is ____________ the house. (atrás)", "behind"], ["The shoes are ____________ the chair. (embaixo)", "under"], ["The pencil is ____________ the book. (em cima)", "on"]),
  ordens: escritas(
    ["Close the door.", "Do not close the door. (ou Don't close the door.)"], ["Eat in class.", "Do not eat in class. (ou Don't eat in class.)"],
    ["Turn left.", "Do not turn left. (ou Don't turn left.)"], ["Sit here.", "Do not sit here. (ou Don't sit here.)"],
    ["Touch the dog.", "Do not touch the dog. (ou Don't touch the dog.)"], ["Swim in the river.", "Do not swim in the river. (ou Don't swim in the river.)"],
    ["Write on the table.", "Do not write on the table. (ou Don't write on the table.)"], ["Go now.", "Do not go now. (ou Don't go now.)"]),
  can: pares(
    ["A bird ________ fly.", "can"], ["A baby ________ drive.", "can't"], ["A horse ________ run fast.", "can"], ["A fish ________ walk.", "can't"],
    ["A turtle ________ swim.", "can"], ["A cat ________ write.", "can't"], ["A rabbit ________ jump.", "can"], ["A snake ________ ride a bike.", "can't"]),
  "presente-continuo": pares(
    ["Listen! The dog ________________ (bark).", "is barking"], ["I ________________ (eat) lunch now.", "am eating"], ["They ________________ (watch) a film now.", "are watching"], ["Look! It ________________ (rain).", "is raining"],
    ["We ________________ (study) English now.", "are studying"], ["Leo ________________ (sleep) now.", "is sleeping"], ["You ________________ (speak) very fast now.", "are speaking"], ["My sister ________________ (drink) juice now.", "is drinking"]),
};
