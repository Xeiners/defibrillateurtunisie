export type Brand = {
  id: string
  /** Nom du client : il sert aussi de texte alternatif au logo. */
  name: string
  /** Chemin du logo, servi depuis `public/marques/`. */
  logo: string
}

/**
 * Clients affichés dans la bande « Ils nous font confiance », en un seul
 * défilement. Les secteurs sont mêlés : deux logos voisins ne se ressemblent
 * pas.
 *
 * Ce sont des RÉFÉRENCES CLIENTS, pas des marques d'appareils : afficher un
 * logo ici affirme que l'établissement est équipé par nous. Ne garder que ceux
 * dont l'accord est acquis.
 *
 * Les fichiers sont recadrés au plus près du logo : sans cela, leurs marges
 * blanches les faisaient paraître de tailles différentes dans la bande. Pour en
 * ajouter un, déposer le fichier dans `public/marques/`, le recadrer de même et
 * l'inscrire ici.
 */
export const brands: Brand[] = [
  { id: 'airbus', name: 'Airbus', logo: '/marques/airbus.svg' },
  { id: 'amen-bank', name: 'Amen Bank', logo: '/marques/amen_bank.png' },
  { id: 'movenpick', name: 'Mövenpick', logo: '/marques/movenpick.png' },
  { id: 'totalenergies', name: 'TotalEnergies', logo: '/marques/totalenergies.png' },
  { id: 'uib', name: 'UIB', logo: '/marques/uib.png' },
  { id: 'sheraton', name: 'Sheraton', logo: '/marques/sheraton.png' },
  { id: 'steg', name: 'STEG', logo: '/marques/steg1.png' },
  { id: 'banque-de-tunisie', name: 'Banque de Tunisie', logo: '/marques/banque_de_tunisie.png' },
  { id: 'radisson-blu', name: 'Radisson Blu', logo: '/marques/radisson-blu.svg' },
  { id: 'eni-sergaz', name: 'ENI Sergaz', logo: '/marques/eni_sergaz.jpg' },
  { id: 'carrefour', name: 'Carrefour', logo: '/marques/carrefour.png' },
  { id: 'laico', name: 'Laico', logo: '/marques/laico.png' },
  { id: 'mecachrome', name: 'Mecachrome', logo: '/marques/mecachrome.png' },
  { id: 'planetfoot', name: 'Planet Foot', logo: '/marques/planetfoot.png' },
  { id: 'magic-hotel', name: 'Magic Hotels', logo: '/marques/magichotel.png' },
  { id: 'teleperformance', name: 'Teleperformance', logo: '/marques/teleperformance.png' },
  { id: 'royal-garden', name: 'Royal Garden', logo: '/marques/royalgarden.png' },
  { id: 'ulysse', name: 'Ulysse', logo: '/marques/ulysse.png' },
  { id: 'iberos', name: 'Iberos', logo: '/marques/iberos.png' },
  { id: 'la-cigale', name: 'La Cigale', logo: '/marques/la-cigale.png' },
  { id: 'republique', name: 'La République', logo: '/marques/republique.png' },
]
