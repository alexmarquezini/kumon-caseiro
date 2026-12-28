import type { Bloco, Folha, Questao, Semana } from "./tipos";

// Em Português as repetições usam a mesma folha: refazer o texto com calma faz parte do treino.

const q = (enunciado: string, resposta: string): Questao => ({ enunciado, resposta });
const aberta = (enunciado: string, resposta: string, linhas = 2): Questao => ({ enunciado, resposta, linhas });
const escolha = (enunciado: string, alternativas: string[], resposta: string): Questao => ({ enunciado, alternativas, resposta });

const comum = (semana: number, letra: string, blocos: Bloco[]) => ({
  id: `p${semana}-${letra}`,
  materia: "portugues" as const,
  semana,
  tempoConta: false,
  total: blocos.reduce((t, b) => t + b.questoes.length, 0),
  blocos: () => blocos,
});

const ortografia = (semana: number, titulo: string, dica: string, blocos: Bloco[]): Folha => ({
  ...comum(semana, "a", blocos), dia: "Terça", titulo, dica, meta: [5, 8], precisaoMinima: 0.9,
});

const leitura = (semana: number, titulo: string, paragrafos: string[], questoes: Questao[]): Folha => ({
  ...comum(semana, "b", [{ colunas: 1, texto: { titulo, paragrafos }, questoes }]),
  dia: "Quinta",
  titulo: `Interpretação: ${titulo}`,
  dica: "Leia a pergunta, volte ao texto, sublinhe onde está a resposta e só então escreva. Curto e direto.",
  meta: [10, 15],
  precisaoMinima: 0.8,
});

const bloco = (titulo: string, instrucao: string | undefined, ...questoes: Questao[]): Bloco => ({ titulo, instrucao, colunas: 1, altura: 30, questoes });

export const portugues: Semana[] = [
  {
    numero: 1, materia: "portugues", titulo: "Mas ou mais, porquês, mal ou mau", objetivo: "Fixar trocas comuns e achar a ideia central de um texto.",
    folhas: [
      ortografia(1, "Mas/mais, porquês, mal/mau", "Mal é o contrário de bem. Mau é o contrário de bom. Mais é o contrário de menos.", [
        bloco("Mas ou mais", undefined,
          q("Ela estudou muito, ________ não conseguiu terminar a tempo.", "mas"),
          q("Marina quer ler ________ livros este mês.", "mais"),
          q("O dia estava ensolarado, ________ ventava bastante.", "mas"),
          q("Quanto ________ praticamos, melhor fica o cálculo mental.", "mais")),
        bloco("Por que, porque, por quê ou porquê", undefined,
          q("________ você não fez o exercício agora?", "Por que"),
          q("Não fui ao parque ________ estava chovendo.", "porque"),
          q("Você está tão pensativa ________?", "por quê"),
          q("Não entendi o ________ de tanta pressa.", "porquê")),
        bloco("Mal ou mau", undefined,
          q("O lobo da história era muito ________.", "mau"),
          q("Ela acordou de ________ humor hoje.", "mau")),
      ]),
      leitura(1, "O poder dos pequenos hábitos", [
        "Dizem que uma montanha não se move de uma só vez, mas grão de areia por grão de areia. Na aprendizagem, acontece algo muito semelhante. Quando nos sentamos todos os dias para resolver pequenos problemas, ler algumas páginas ou treinar uma nova língua durante apenas quinze ou vinte minutos, nosso cérebro constrói caminhos duradouros.",
        "No começo, o progresso pode parecer quase imperceptível. Porém, com o passar das semanas, tarefas que antes causavam medo e hesitação tornam-se naturais e ágeis. A chave do domínio não é o esforço exagerado em um único dia, mas a disciplina serena da repetição constante.",
      ], [
        aberta("Com o que o autor compara a aprendizagem e por quê?", "Com uma montanha movida grão por grão, porque aprender também acontece aos poucos."),
        aberta("Qual é a ideia central do texto?", "A prática pequena e constante leva ao domínio, mais do que um grande esforço de uma vez só."),
        aberta("O que acontece com tarefas difíceis depois de semanas de treino?", "Tornam-se naturais e ágeis.", 1),
        escolha("No texto, \"disciplina serena da repetição constante\" quer dizer:", ["Fazer as tarefas com pressa para terminar logo.", "Praticar todos os dias, com calma e perseverança.", "Estudar muitas horas só antes das provas.", "Desistir quando um problema é difícil."], "b"),
        aberta("Copie do texto uma palavra de sentido oposto a \"agitada\".", "serena", 1),
      ]),
    ],
  },
  {
    numero: 2, materia: "portugues", titulo: "A ou há, onde ou aonde", objetivo: "Fixar trocas comuns e responder exatamente o que a pergunta pede.",
    folhas: [
      ortografia(2, "A/há, onde/aonde, s/z/ç", "Há indica tempo que passou ou algo que existe. Aonde vai com verbo de movimento.", [
        bloco("A ou há", undefined,
          q("Não vejo minha prima ________ duas semanas.", "há"), q("O cinema fica ________ três quadras daqui.", "a"),
          q("Daqui ________ pouco vamos jantar.", "a"), q("________ muitos alunos dedicados na turma.", "Há")),
        bloco("Onde ou aonde", undefined,
          q("________ você guardou o estojo de lápis?", "Onde"), q("________ você vai com tanta pressa?", "Aonde"),
          q("Esta é a escola ________ eu estudo.", "onde"), q("Queremos saber ________ vocês pretendem chegar.", "aonde")),
        bloco("S, z ou ç", undefined, q("rapide___", "rapidez"), q("aten___ão", "atenção")),
      ]),
      leitura(2, "O relógio de Sofia", [
        "Sofia adorava desenhar, mas sempre deixava para começar suas ilustrações tarde da noite. O resultado era quase sempre o mesmo: cansaço, traços apressados e desenhos inacabados na gaveta. Um dia, seu avô presenteou-a com um pequeno relógio de areia de dez minutos. Ele disse: \"Não tente pintar o mundo inteiro hoje. Dedique apenas estes dez minutos com total presença\".",
        "Sofia aceitou a proposta. Dia após dia, quando a areia terminava de cair, ela guardava seus lápis com a sensação de dever cumprido. Em dois meses, seu primeiro caderno de arte estava completo e impecável.",
      ], [
        aberta("Que problema Sofia enfrentava antes de ganhar o presente?", "Começava a desenhar tarde da noite, ficava cansada e não terminava os desenhos."),
        aberta("O que o avô quis dizer com \"Não tente pintar o mundo inteiro hoje\"?", "Que ela não precisava fazer tudo de uma vez, só um pouco por dia com atenção."),
        aberta("O que mudou no hábito de Sofia?", "Passou a desenhar dez minutos por dia, com foco.", 1),
        escolha("No texto, \"impecável\" quer dizer:", ["Incompleto e rápido.", "Perfeito, sem defeitos.", "Difícil de entender.", "Cheio de rasuras."], "b"),
        aberta("Copie a expressão que mostra como Sofia se sentia ao guardar os lápis.", "sensação de dever cumprido", 1),
      ]),
    ],
  },
  {
    numero: 3, materia: "portugues", titulo: "Traz ou trás, sessão ou seção", objetivo: "Separar palavras de som igual e entender causa e consequência em um texto.",
    folhas: [
      ortografia(3, "Traz/trás, sessão/seção, s/ss/ç", "Traz vem de trazer. Sessão é um tempo, como a do cinema. Seção é uma parte, como a da loja.", [
        bloco("Traz ou trás", undefined,
          q("Meu tio sempre ________ frutas do sítio.", "traz"), q("O gato se escondeu atrás da porta e olhou para ________.", "trás"),
          q("Ela ________ o caderno completo toda sexta.", "traz")),
        bloco("Sessão ou seção", undefined,
          q("A ________ do filme começa às quatro.", "sessão"), q("Os cadernos ficam na ________ de papelaria.", "seção"),
          q("Leia primeiro a ________ de esportes do jornal.", "seção")),
        bloco("S, ss ou ç", undefined, q("pa___ado", "passado"), q("can___ado", "cansado"), q("cabe___a", "cabeça"), q("profe___or", "professor")),
      ]),
      leitura(3, "A horta do prédio", [
        "O terraço do prédio de Lia só servia para guardar cadeiras quebradas. Em março, a síndica avisou que o espaço seria trancado, porque ninguém cuidava dele. Lia pediu um mês de prazo. Com a ajuda de três vizinhos, limpou o chão, juntou caixotes de feira e plantou alface, salsinha e tomate-cereja.",
        "Na segunda semana, o sol forte queimou metade das mudas. Lia pensou em desistir, mas o senhor Antônio, do quinto andar, mostrou como fazer sombra com um lençol velho. No fim do prazo, a síndica subiu com o cadeado na mão. Desceu com um maço de salsinha e sem o cadeado.",
      ], [
        aberta("Por que a síndica queria trancar o terraço?", "Porque ninguém cuidava do espaço.", 1),
        aberta("O que aconteceu na segunda semana e como o problema foi resolvido?", "O sol queimou metade das mudas; fizeram sombra com um lençol velho, ideia do senhor Antônio."),
        aberta("O final não diz o que a síndica decidiu, mas dá pistas. O que ela decidiu e qual é a pista?", "Decidiu não trancar o terraço; ela desceu sem o cadeado."),
        escolha("O texto mostra principalmente que:", ["Plantar em casa é mais barato.", "Síndicas não gostam de plantas.", "Com cuidado e ajuda, um espaço abandonado pode mudar.", "Alface não cresce no sol."], "c"),
        aberta("Copie do texto a palavra que indica o tempo que Lia tinha para mudar o terraço.", "prazo (também vale \"mês\")", 1),
      ]),
    ],
  },
  {
    numero: 4, materia: "portugues", titulo: "Acentuação", objetivo: "Acentuar palavras do dia a dia e diferenciar fato de opinião.",
    folhas: [
      ortografia(4, "Acentuação de palavras comuns", "Fale a palavra em voz alta e ache a sílaba mais forte. Toda proparoxítona tem acento.", [
        bloco("Reescreva com o acento que falta", undefined,
          q("matematica: ________________", "matemática"), q("facil: ________________", "fácil"), q("voce: ________________", "você"),
          q("tambem: ________________", "também"), q("lampada: ________________", "lâmpada"), q("saude: ________________", "saúde")),
        bloco("Escolha a palavra certa", undefined,
          q("Minha avó ________ de Minas. (é / e)", "é"), q("Eles ________ uma prova amanhã. (tem / têm)", "têm"),
          q("Ontem ela não ________ sair. (pode / pôde)", "pôde"), q("Vou ________ o livro na estante. (por / pôr)", "pôr")),
      ]),
      leitura(4, "Dormir também é estudar", [
        "Muita gente acha que virar a noite estudando é sinal de esforço. Para mim, é um mau negócio. Enquanto dormimos, o cérebro continua trabalhando: ele organiza o que vimos durante o dia e guarda uma parte na memória. Quem corta o sono corta também essa etapa.",
        "Há outro problema. Com sono, prestamos menos atenção e erramos contas que já sabíamos fazer. Por isso, na véspera de uma prova, a melhor estratégia costuma ser uma revisão curta à tarde, mochila arrumada e cama cedo. O caderno pode esperar. O cérebro, não.",
      ], [
        aberta("Qual é a opinião do autor sobre virar a noite estudando?", "Que não vale a pena, é um mau negócio.", 1),
        aberta("Segundo o texto, o que o cérebro faz enquanto dormimos?", "Organiza o que vimos no dia e guarda uma parte na memória."),
        aberta("Que conselho o autor dá para a véspera de uma prova?", "Revisar um pouco à tarde, arrumar a mochila e dormir cedo."),
        escolha("Qual frase do texto é uma opinião?", ["\"o cérebro continua trabalhando\"", "\"Para mim, é um mau negócio\"", "\"prestamos menos atenção\"", "\"ele organiza o que vimos durante o dia\""], "b"),
        aberta("Copie do texto a palavra que indica o dia anterior a um acontecimento.", "véspera", 1),
      ]),
    ],
  },
  {
    numero: 5, materia: "portugues", titulo: "Concordância e pontuação", objetivo: "Combinar verbo e sujeito, usar a vírgula em listas e perceber o ponto de vista de quem narra.",
    folhas: [
      ortografia(5, "Concordância e vírgula", "Pergunte ao verbo: quem fez? O verbo combina com essa resposta.", [
        bloco("Escolha a forma certa", undefined,
          q("As meninas ________ cedo. (chegou / chegaram)", "chegaram"), q("A turma ________ animada. (está / estão)", "está"),
          q("Nós ________ ao museu ontem. (foi / fomos)", "fomos"), q("________ dez minutos para o fim. (Falta / Faltam)", "Faltam"),
          q("A gente ________ de ler. (gosta / gostamos)", "gosta"), q("________ muitas pessoas na fila. (Havia / Haviam)", "Havia")),
        bloco("Reescreva com as vírgulas que faltam", undefined,
          { enunciado: "Comprei lápis borracha caderno e cola.", resposta: "Comprei lápis, borracha, caderno e cola.", linhas: 1 },
          { enunciado: "Pedro venha almoçar!", resposta: "Pedro, venha almoçar!", linhas: 1 },
          { enunciado: "Recife capital de Pernambuco tem muitas pontes.", resposta: "Recife, capital de Pernambuco, tem muitas pontes.", linhas: 1 },
          { enunciado: "Sim eu terminei a lição.", resposta: "Sim, eu terminei a lição.", linhas: 1 }),
      ]),
      leitura(5, "O gol que não valeu", [
        "Faltava um minuto e o jogo estava empatado. A bola sobrou para mim, chutei sem pensar e ela entrou. A torcida gritou, meus amigos correram para me abraçar, e o juiz apontou para o centro do campo. Só eu sabia: antes do chute, a bola tinha batido na minha mão.",
        "Fiquei parado enquanto todos pulavam. Podia ficar quieto, ninguém tinha visto. Então andei até o juiz e contei. O gol foi anulado e o jogo terminou empatado. No vestiário ninguém falou comigo. Na segunda-feira, o goleiro do outro time me esperava no portão da escola. Estendeu a mão e disse: \"Quero jogar no seu time\".",
      ], [
        aberta("Quem conta a história: alguém que viu o jogo ou um jogador? Como você sabe?", "Um jogador; o texto usa \"para mim\", \"chutei\", \"minha mão\"."),
        aberta("O que só o narrador sabia sobre o gol?", "Que a bola tinha batido na mão dele antes do chute.", 1),
        aberta("Por que os colegas não falaram com ele no vestiário?", "Porque estavam chateados: ele contou a verdade e o gol foi anulado."),
        escolha("O gesto do goleiro mostra que ele:", ["Queria se vingar do narrador.", "Admirou a honestidade do narrador.", "Queria rir do narrador.", "Achou que o gol foi válido."], "b"),
        aberta("Copie do texto a palavra que significa \"cancelado\".", "anulado", 1),
      ]),
    ],
  },
  {
    numero: 6, materia: "portugues", titulo: "Revisão das trocas comuns", objetivo: "Misturar tudo o que já foi visto e ler um texto informativo.",
    folhas: [
      ortografia(6, "Revisão geral", "Não tenha pressa: cada frase usa uma regra diferente das semanas anteriores.", [
        bloco("Escolha a forma certa", undefined,
          q("Ele correu, ________ perdeu o ônibus. (mas / mais)", "mas"), q("Estudo aqui ________ três anos. (a / há)", "há"),
          q("________ você vai nas férias? (Onde / Aonde)", "Aonde"), q("Ela canta ________, mas dança bem. (mal / mau)", "mal"),
          q("Quem ________ o bolo? (trás / traz)", "traz"), q("Não sei ________ ela chorou. (por que / porque)", "por que"),
          q("Os alunos ________ dúvidas. (tem / têm)", "têm"), q("A última ________ de cinema lotou. (sessão / seção)", "sessão"),
          q("________ poucos lugares vazios. (Havia / Haviam)", "Havia"), q("Ontem ele não ________ vir. (pode / pôde)", "pôde")),
      ]),
      leitura(6, "Por que o céu escurece mais cedo no inverno", [
        "No sul do Brasil, em junho, já é quase noite às seis da tarde. Em dezembro, no mesmo horário, ainda há sol. A diferença acontece porque a Terra gira inclinada. Durante uma parte do ano, o hemisfério sul fica mais voltado para o Sol e recebe luz por mais horas: é o verão. Seis meses depois, a situação se inverte e os dias ficam curtos.",
        "Perto da linha do equador, quase não se nota essa mudança. Em cidades como Macapá, o dia e a noite têm praticamente a mesma duração o ano inteiro. Quanto mais longe do equador, maior é a diferença entre os dias de verão e os de inverno.",
      ], [
        aberta("Por que a duração do dia muda ao longo do ano?", "Porque a Terra gira inclinada e, em cada época, um hemisfério fica mais voltado para o Sol."),
        aberta("O que acontece com os dias em Macapá, e por quê?", "Têm quase a mesma duração o ano todo, porque a cidade fica perto da linha do equador."),
        aberta("Em junho, onde a noite chega mais cedo: em Porto Alegre ou em Macapá? Explique com o texto.", "Em Porto Alegre, que está mais longe do equador e tem dias curtos no inverno."),
        escolha("O objetivo principal do texto é:", ["Contar uma história inventada.", "Convencer o leitor a viajar.", "Explicar um fato da natureza.", "Dar uma ordem."], "c"),
        aberta("Copie do texto a palavra que significa \"muda para o contrário\".", "inverte", 1),
      ]),
    ],
  },
];
