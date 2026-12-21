export const projects = [
  {
    slug: 'soccorsoweb', repo: 'SoccorsoWeb-SWA', cover: 'soccorso',
    stack: ['Java 21', 'Spring Boot', 'Spring Security', 'Spring Data JPA', 'OpenAPI'],
    it: {
      name: 'SoccorsoWeb',
      title: 'SoccorsoWeb, API REST per le missioni di soccorso',
      intro: 'SoccorsoWeb è un’API per coordinare gli interventi di soccorso. I cittadini segnalano un’emergenza, gli operatori assegnano una squadra e, a intervento concluso, la squadra torna disponibile.',
    },
    en: {
      name: 'SoccorsoWeb',
      title: 'SoccorsoWeb, a REST API for rescue operations',
      intro: 'SoccorsoWeb is an API for coordinating emergency responses. Residents report an emergency, operators assign a crew, and the crew becomes available again when the mission ends.',
    },
  },
  {
    slug: 'smart-farm-iot', repo: 'smart_farm_iot', cover: 'farm',
    stack: ['Java 25', 'MQTT', 'Mosquitto', 'Node-RED', 'SQLite', 'InfluxDB', 'Grafana'],
    it: {
      name: 'Smart Farm IoT',
      title: 'Smart Farm IoT, monitoraggio agricolo con MQTT',
      intro: 'Smart Farm IoT simula un’azienda agricola con quattro colture e una stazione meteo. I grafici permettono di confrontare le letture dei sensori nel tempo, ad esempio l’umidità del terreno a diverse profondità.',
    },
    en: {
      name: 'Smart Farm IoT',
      title: 'Smart Farm IoT, crop monitoring with MQTT',
      intro: 'Smart Farm IoT simulates a farm with four crops and a weather station. Charts let you compare sensor readings over time, including soil moisture at different depths.',
    },
  },
  {
    slug: 'architect-council', repo: 'architect-council', cover: 'council',
    stack: ['Java 21', 'Spring Boot', 'JSON Schema', 'React', 'TypeScript', 'Docker'],
    it: {
      name: 'Architect Council',
      title: 'Architect Council, un protocollo per il dibattito tra agenti IA',
      intro: 'Architect Council è un progetto in sviluppo per far discutere più agenti IA sulle scelte di architettura software. La prima versione registra le proposte e verifica a quale idea si riferisce ogni critica.',
    },
    en: {
      name: 'Architect Council',
      title: 'Architect Council, a protocol for AI agent debates',
      intro: 'Architect Council is a work in progress that aims to let AI agents debate software architecture choices. The first version records proposals and checks which proposal each critique refers to.',
    },
  },
  {
    slug: 'scacchi', repo: 'lpo-scacchi', cover: 'scacchi',
    stack: ['Java', 'JavaFX', 'FXML', 'Maven'],
    it: {
      name: 'Scacchi',
      title: 'Scacchi in JavaFX, mosse legali e partite contro il bot',
      intro: 'Un gioco di scacchi per desktop sviluppato in gruppo. Puoi sfidare un amico sullo stesso computer o giocare contro un bot. La scacchiera evidenzia le mosse consentite e puoi salvare la partita per riprenderla più tardi.',
    },
    en: {
      name: 'Chess',
      title: 'Chess in JavaFX, legal moves and a computer opponent',
      intro: 'A desktop chess game we built as a team. Play a friend on the same computer or take on a bot. The board highlights legal moves, and you can save a game to finish it later.',
    },
  },
]
