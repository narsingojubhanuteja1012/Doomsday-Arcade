export interface Chapter {
  title: string
  brief: string
  theory: string
  adaptation: string
  source: { label: string; href: string }
}

export const moviePremise = {
  text: 'Disney’s synopsis follows heroes from three universes as their worlds head for a collision. Marvel’s trailers feature Doctor Doom alongside the Avengers, the X-Men, and the Fantastic Four.',
  source: { label: 'Disney’s official synopsis and trailers', href: 'https://movies.disney.com/avengers-doomsday' }
}

export const arcadeStory = {
  title: 'Doom’s plan for one world',
  paragraphs: [
    'Universes are colliding in events called incursions. In the arcade’s fan-made story, Doctor Doom pushes their worlds together and hunts the heroes who could stop him. From Castle Doom, he gathers the power and surviving pieces of those realities to forge Battleworld, a single universe he intends to rule.',
    'Cyclops holds off Doom’s machines while the capture squads close in. Doom takes prisoners from different worlds, and Thor breaks into the castle to free them. Spider-Man carries word of Doom’s plan to an extraction portal. If Peter reaches it, the rescued heroes can warn the other worlds before they collide.'
  ],
  inspiration: {
    label: 'Story inspiration from r/FanTheories',
    href: 'https://www.reddit.com/r/FanTheories/comments/1wglexd/avengers_doomsday_doom_will_undo_the_path_that/'
  }
}

export const chapters: Record<string, Chapter> = {
  'optic-assault': {
    title: 'The Sentinel Swarm',
    brief: 'Cyclops holds the line as Doom’s machines descend.',
    theory: '9to5Marvel proposes that Doom salvages Sentinels from the X-Men’s world and uses sorcery to send them back against the mutants.',
    adaptation: 'The arcade turns that machine army into waves of Doom-shaped drones. Blast as many as you can with Cyclops’s optic beam and buy time for the other heroes.',
    source: {
      label: '9to5Marvel’s Sentinel theories',
      href: 'https://www.9to5marvel.com/why-does-doctor-doom-control-sentinels-avengers-doomsday/'
    }
  },
  'capture-maze': {
    title: 'Doom’s Collection',
    brief: 'Play as Doom as he gathers prisoners for Battleworld.',
    theory: 'In an r/MCUTheories discussion, u/steeleleets suggests Doom might capture powerful beings across the multiverse to hold the pieces of Battleworld together.',
    adaptation: 'In the arcade, Doom targets Captain America, Wolverine, and Human Torch. Use power cores to recharge your traps and capture all three before they escape.',
    source: {
      label: 'The r/MCUTheories discussion',
      href: 'https://www.reddit.com/r/MCUTheories/comments/1x712to/who_will_be_collected_by_doctor_doom_for_doomsday/'
    }
  },
  'castle-infiltration': {
    title: 'The Castle Breakout',
    brief: 'Thor enters Castle Doom to free the prisoners.',
    theory: 'ScreenCrush speculates that Doom kidnaps Thor’s adopted daughter, Love, for her cosmic power and that Thor fights through Doombots to get her back.',
    adaptation: 'In the arcade, Thor sets out to rescue Captain America, Wolverine, Human Torch, and Cyclops. Find keys, cross the laser gates, and open their cages before Doom reaches the vault.',
    source: {
      label: 'ScreenCrush’s Doomsday trailer breakdown',
      href: 'https://screencrush.com/video/avengers-doomsday-trailer-breakdown-marvel-easter-eggs-you-missed/'
    }
  },
  'spider-man-escape': {
    title: 'The Last Portal',
    brief: 'Spider-Man races Doom to a portal before the worlds collide.',
    theory: 'A fan theory reported by GamesRadar+ connects similar glitches in the Spider-Man: Brand New Day and Avengers: Endgame Encore credits scenes. The fan suggests that Doom may be behind Peter Parker’s disappearance.',
    adaptation: 'The arcade imagines Peter getting a chance to escape that capture. Jump crates, duck signs, and swing across Latveria’s rooftops to get Doom’s plans through the extraction portal.',
    source: {
      label: 'GamesRadar+ on the Spider-Man abduction theory',
      href: 'https://www.gamesradar.com/entertainment/marvel-movies/marvel-fans-have-a-theory-that-doctor-doom-has-already-kidnapped-spider-man/'
    }
  }
}

