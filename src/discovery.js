// The main journey stays a six-stop route. These stops can be requested separately.
export const discoveries=[
 {id:'yapahuwa',name:'Yapahuwa',region:'North Western Province',text:'A stone staircase climbs out of the trees towards a doorway set against a wall of rock. Pause halfway up to look at the lions guarding the steps.',tip:'Break the drive north towards Anuradhapura near Maho. Leave time for the carvings at the foot of the fortress before tackling the steep staircase.'},
 {id:'ritigala',name:'Ritigala',region:'North Central Province',text:'Under the forest canopy, a paved path winds between stone platforms and the remains of an ancient monastery. The quiet is part of the walk.',tip:'Ask about a morning detour from the Habarana area. Follow the signed visitor path through the ruins and respect the boundaries of the nature reserve.'},
 {id:'buduruwagala',name:'Buduruwagala',region:'Uva Province',text:'Seven figures emerge from a single face of rock near Wellawaya. A tall standing Buddha occupies the centre, flanked by two groups of three.',tip:'On the way from Ella towards the south, leave time for the side road beyond Wellawaya. Look for traces of colour on the rock and dress for a temple visit.'},
 {id:'dambulla',name:'Dambulla',region:'Cultural Triangle',text:'From a sunlit terrace, step into five cave shrines where painted ceilings follow the natural curves of the rock.',tip:'Pair the caves with a night near Sigiriya. Visit early to climb the steps in cooler air and bring a pair of socks for the hot stone terrace.'},
 {id:'polonnaruwa',name:'Polonnaruwa',region:'Cultural Triangle',text:'Follow the old capital from the palace walls to the circular terraces of the Vatadage and the Buddhas carved into granite at Gal Vihara.',tip:'The sites are spread out. Choose a few stops with your host and ask about cycling between them if you enjoy a slower pace.'},
 {id:'anuradhapura',name:'Anuradhapura',region:'North Central Province',text:'Walk with pilgrims towards the white dome of Ruwanwelisaya. Beyond the stupa, pools and carved stone thresholds mark the scale of the ancient capital.',tip:'Allow a morning for the sacred city. Cover your shoulders and knees and leave time for a quiet walk around the Sri Maha Bodhi.'},
 {id:'pidurangala',name:'Pidurangala',region:'Near Sigiriya',text:'From the open rock, Sigiriya rises above an unbroken stretch of green. The path passes a temple and a reclining Buddha before the final scramble.',tip:'Plan this separately from the fortress climb. Bring a light for an early start and ask your host about the boulders on the last stretch.'},
 {id:'nuwara-eliya',name:'Nuwara Eliya',region:'Hill country',text:'Tea bushes trace the bends of the road into town. Spend the morning on an estate, then walk among the flower beds at Hakgala Botanical Garden.',tip:'On the drive between Kandy and Ella, allow time to stop at a viewpoint. Ask which estates are welcoming visitors on your dates.'}
].map(place=>({...place,image:place.id}))

export const album={
 'sigiriya-smiles':['Guests','Together at Sigiriya'],
 'waterfall':['Nature','Falls in the hill country'],
 'tea-friends':['Guests','Among the tea bushes'],
 'rock-view':['Landscapes','Sigiriya across the water'],
 'rail-friends':['Guests','A window on the hills'],
 'sunset-shore':['Landscapes','Last light on the coast'],
 'safari-friends':['Guests','Ready for the safari'],
 'blue-train':['Landscapes','The train at Nine Arches Bridge'],
 'king-coconut':['Guests','A stop for king coconuts'],
 'anuradhapura':['Heritage','Ruwanwelisaya, Anuradhapura'],
 'panorama':['Guests','Above the valley'],
 'elephant':['Nature','A quiet encounter'],
 'cave-visit':['Guests','Visiting the cave temple'],
 'mist':['Landscapes','Mist rolling over the hills'],
 'tea-baskets':['Guests','A morning on the estate'],
 'dambulla':['Heritage','Inside the Dambulla caves'],
 'overlook':['Guests','A pause at the lookout'],
 'first-light':['Landscapes','Waiting for sunrise'],
 'dinner':['Guests','Around the dinner table'],
 'galle':['Heritage','The lighthouse at Galle Fort'],
 'wild-elephant':['Nature','An elephant in Yala'],
 'beach':['Guests','A day by the sea'],
 'polonnaruwa':['Heritage','Walls of the ancient capital'],
 'coast':['Landscapes','Palms along the shore'],
 'temple':['Guests','A temple visit in Kandy'],
 'buduruwagala':['Heritage','Carved in stone, Buduruwagala'],
 'nine-arches':['Landscapes','The railway curving through Ella'],
 'guide':['Guests','On the road with Asantha']
}

export const photoSources={
 'anuradhapura':33713453,'polonnaruwa':33171754,'pidurangala':19808528,
 'nuwara-eliya':4403937,'blue-train':4769075,'wild-elephant':17281958,
 'nine-arches':12147639,'dambulla':35598970
}
