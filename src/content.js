import {album} from './discovery.js'
export const stops = [
  {
    "id": "colombo",
    "name": "Colombo",
    "lat": 6.927,
    "lng": 79.861,
    "region": "West coast",
    "image": "colombo",
    "text": "After a long flight, an evening on Galle Face Green might be enough. If you have another morning, spend it in Pettah, where porters weave between the market stalls.",
    "tip": "If you’re heading straight to Sigiriya, you can skip the drive into Colombo. A city pick-up and an airport pick-up are two different quotes.",
    "price": 20,
    "lkr": 7000,
    "tours": [
      "tailor-made"
    ]
  },
  {
    "id": "sigiriya",
    "name": "Sigiriya",
    "lat": 7.957,
    "lng": 80.76,
    "region": "Cultural Triangle",
    "image": "sigiriya",
    "text": "Look down from the top and you can still make out the lines of the water gardens you walked through on the way in.",
    "tip": "Want the photograph of the rock above the trees? That’s the view from Pidurangala. Save a separate morning for it if you’d like to climb both.",
    "price": 60,
    "lkr": 18000,
    "tours": [
      "ancient-kingdoms",
      "tea-country"
    ]
  },
  {
    "id": "kandy",
    "name": "Kandy",
    "lat": 7.29,
    "lng": 80.64,
    "region": "Central hills",
    "image": "kandy",
    "text": "The Temple of the Tooth sits right beside Kandy Lake. A few streets back, the shops and market give you a glimpse of an ordinary working day in the city.",
    "tip": "Put the lake walk and temple visit together. If you arrive late from Sigiriya, keep the temple for the morning before driving into the hills.",
    "price": 55,
    "lkr": 16500,
    "tours": [
      "tea-country",
      "highlands-to-coast"
    ]
  },
  {
    "id": "ella",
    "name": "Ella",
    "lat": 6.875,
    "lng": 81.047,
    "region": "Hill country",
    "image": "blue-train",
    "text": "There are two ways to see the train at Nine Arches Bridge. You can ride over it or find a spot among the tea bushes to watch it cross.",
    "tip": "If you want to ride into Ella, send your train details before we plan the drive. We’ll agree where to meet again and who takes the bags.",
    "price": 100,
    "lkr": 30000,
    "tours": [
      "tailor-made"
    ]
  },
  {
    "id": "yala",
    "name": "Yala",
    "lat": 6.38,
    "lng": 81.52,
    "region": "Southern wilderness",
    "image": "wild-elephant",
    "text": "A painted stork standing perfectly still in the shallows can hold your attention for longer than you’d think. Tell your jeep driver if you’d like to stay a while.",
    "tip": "A leopard sighting takes luck. Plan around the time you want in the park, and check the entry fees separately from the jeep price.",
    "price": 105,
    "lkr": 35000,
    "tours": [
      "yala-safari",
      "tailor-made"
    ]
  },
  {
    "id": "galle",
    "name": "Galle",
    "lat": 6.03,
    "lng": 80.217,
    "region": "South coast",
    "image": "galle",
    "text": "At the lighthouse you can turn either way. Follow the wall for a breeze off the sea, or slip into the lanes behind it for lunch in the shade.",
    "tip": "Coming from Mirissa? Arrange the drive back before you leave, especially if you’d like to stay on the ramparts until sunset.",
    "price": 43,
    "lkr": 13000,
    "tours": [
      "heritage-ocean",
      "tailor-made"
    ]
  }
]
export const tours = [
  {
    "id": "ancient-kingdoms",
    "name": "The Ancient Kingdoms",
    "image": "polonnaruwa",
    "theme": "History & archaeology",
    "summary": "Give each ancient city its own day. You’ll have time to look up at the painted ceilings in Dambulla and still get an early start on Sigiriya the next morning.",
    "route": [
      "Dambulla",
      "Sigiriya",
      "Polonnaruwa",
      "Anuradhapura"
    ],
    "notes": [
      "Arrive in time for the cave temples. There are steps up to the terrace, so a late flight is a good reason to move this visit to another day.",
      "Start early in the water gardens. You can spend the morning here even if the stairs beyond the lion’s paws are more than you fancy.",
      "The ruins are spread out. Pick the palace and Gal Vihara for a shorter visit, or set aside the day to explore by bicycle.",
      "Leave a morning for Sri Maha Bodhi and Ruwanwelisaya. These are active places of worship, so pack something that covers shoulders and knees."
    ],
    "duration": "4 days",
    "nights": "Two nights near Sigiriya, then a night in Anuradhapura."
  },
  {
    "id": "tea-country",
    "name": "Ancient Kingdoms to Tea Country",
    "image": "tea",
    "theme": "Culture & hill country",
    "summary": "If you want to see Sigiriya and spend a morning on a tea estate, take the road through Kandy. The city makes a useful overnight stop between the two.",
    "route": [
      "Sigiriya",
      "Kandy",
      "Nuwara Eliya"
    ],
    "notes": [
      "Stay close to the rock so you can start the climb early. For a view of the fortress itself, choose Pidurangala instead.",
      "Keep the evening for a walk beside the lake. Decide whether to visit the Temple of the Tooth that evening or the next morning.",
      "Leave time to stop on the winding road up. Check which estate is receiving visitors before setting aside a morning for a tasting."
    ],
    "duration": "5 days",
    "nights": "Two nights near Sigiriya, one in Kandy and one in Nuwara Eliya."
  },
  {
    "id": "heritage-ocean",
    "name": "Heritage to the Ocean",
    "image": "galle",
    "theme": "Heritage & coast",
    "summary": "Spend the first few mornings exploring the old capitals. Once you reach Galle, put the alarm clock away.",
    "route": [
      "Cultural Triangle",
      "Galle",
      "South coast"
    ],
    "notes": [
      "Choose Dambulla and Sigiriya if you want a single base. Add a night for Polonnaruwa if ancient cities are the reason you’re coming.",
      "Keep the drive south as a travel day. After a night inside or near the fort, you can explore the lanes before lunch.",
      "Tell Asantha whether you’d like to walk to cafés or spend the day near your hotel. That helps narrow down the stretch of coast."
    ],
    "duration": "6 days",
    "nights": "Two nights near Sigiriya, one in Galle and two by the beach."
  },
  {
    "id": "highlands-to-coast",
    "name": "From Highlands to Coast",
    "image": "nine-arches",
    "theme": "Highlands & beaches",
    "summary": "This route gives you a full day in tea country between drives. If you’d rather take the train down to Ella, build that in before choosing your beach hotel.",
    "route": [
      "Cultural Triangle",
      "Kandy",
      "Nuwara Eliya",
      "South coast"
    ],
    "notes": [
      "Start with Dambulla and spend the next morning at Sigiriya. Keeping both nights in one hotel saves packing before the climb.",
      "Break the journey with a night by the lake. Leave room for the temple visit before heading into the hills.",
      "Keep a full day here for a tea estate and Hakgala Gardens. On a wet morning, start with the tea tasting.",
      "The drive down takes a sizeable part of the day. A second night gives you a full day on the beach."
    ],
    "duration": "8 days",
    "nights": "Two nights near Sigiriya, one in Kandy, two in Nuwara Eliya and two on the coast."
  },
  {
    "id": "yala-safari",
    "name": "Yala National Park Safari",
    "image": "jeep",
    "theme": "Wildlife",
    "summary": "The jeep is private. If you’d happily spend half an hour watching one elephant, tell the driver before you set off.",
    "route": [
      "Tissamaharama",
      "Yala"
    ],
    "notes": [
      "Agree the pick-up point and time with Asantha. Confirm which entrance you’re using and whether your quote covers the transfer to the jeep.",
      "Bring binoculars if you enjoy birdwatching. Watch the edges of the waterholes and keep expectations open. Nobody can guarantee a leopard."
    ],
    "rates": "Bolero jeep USD 45 / LKR 13,500 · Hilux luxury jeep USD 60 / LKR 18,500",
    "duration": "1 outing",
    "nights": "Meet in Tissamaharama. For an early jeep departure, consider staying nearby the night before."
  },
  {
    "id": "tailor-made",
    "name": "Tailor-made Sri Lanka",
    "image": "ella",
    "theme": "Private touring",
    "summary": "Here’s one way to fit the six stops on the map into a trip. If you’ve only got a week, tell Asantha which two you’d hate to miss.",
    "route": [
      "Colombo",
      "Sigiriya",
      "Kandy",
      "Ella",
      "Yala",
      "Galle"
    ],
    "notes": [
      "If you’re heading straight to Sigiriya, you can skip the drive into Colombo. A city pick-up and an airport pick-up are two different quotes.",
      "Want the photograph of the rock above the trees? That’s the view from Pidurangala. Save a separate morning for it if you’d like to climb both.",
      "Put the lake walk and temple visit together. If you arrive late from Sigiriya, keep the temple for the morning before driving into the hills.",
      "If you want to ride into Ella, send your train details before we plan the drive. We’ll agree where to meet again and who takes the bags.",
      "A leopard sighting takes luck. Plan around the time you want in the park, and check the entry fees separately from the jeep price.",
      "Coming from Mirissa? Arrange the drive back before you leave, especially if you’d like to stay on the ramparts until sunset."
    ],
    "duration": "10 days",
    "nights": "A sample split is one night in Colombo, two by Sigiriya, one in Kandy, two in Ella, one near Yala and two in Galle."
  }
]
export const interests = [
  "Culture & heritage",
  "Wildlife",
  "Hill country",
  "Coastal escapes",
  "Food & local life",
  "Adventure"
]
export const faq = [
  [
    "How many days should I allow?",
    "With four days, you could stay near Sigiriya and visit Dambulla and Polonnaruwa. For the hills and a few nights by the sea as well, start with an eight to ten day plan. Flight times make a big difference on the first and last days."
  ],
  [
    "Can we change the itinerary?",
    "Yes. If you’d rather have another day in Ella than a second climb, say so. Once you’ve booked rooms or train seats, check what can still move before changing the dates."
  ],
  [
    "What does a private driver cost?",
    "Airport transfers to Colombo are listed at USD 20 or LKR 7,000. Rates include the vehicle, fuel and driver. Season and vehicle availability affect the final quote."
  ],
  [
    "Can you collect us at the airport?",
    "Yes. Share your arrival time, the number of passengers and your first destination. Confirm the vehicle, fare and meeting point with your host."
  ],
  [
    "When should I visit Sri Lanka?",
    "The best month depends on the coast and what you want to do. If your dates are fixed, tell your host whether beaches, walks or wildlife matter most so the route can account for local weather."
  ],
  [
    "How do I confirm a booking?",
    "Send an enquiry through the planner or WhatsApp. Your host will propose a route. Agree on the dates, price, inclusions and cancellation terms in writing before you commit."
  ]
]
export const guides = [
  {
    "id": "colombo-to-sigiriya",
    "title": "Should you stop in Colombo?",
    "image": "sigiriya",
    "intro": "When you land, you’re already outside Colombo. If you want to wake up near Sigiriya, you can go straight there from the airport.",
    "sections": [
      [
        "Check the address on your booking",
        "There’s a difference between “arriving in Colombo” on a flight and asking for a car from a hotel in the city. Send the flight number or the hotel name with your enquiry so the quote starts in the right place."
      ],
      [
        "A night in town",
        "If a walk through Pettah is high on your list, stay the night. Go down to Galle Face in the evening and leave the market for the morning. Get a separate quote for the drive inland."
      ],
      [
        "Which rock did you come to see?",
        "A photograph can settle this. If you’ve saved a picture of the fortress rising out of the forest, you probably want the view from Pidurangala. The last section involves scrambling over boulders. For the palace ruins and water gardens, book time at Sigiriya itself."
      ],
      [
        "Heading to Kandy afterwards",
        "Dambulla makes a useful stop on the way. If you’ve just climbed Sigiriya, consider saving the cave steps for the following morning."
      ]
    ]
  },
  {
    "id": "hill-country",
    "title": "Taking the train into Ella",
    "image": "ella",
    "intro": "Before booking a car for the whole day, decide which part of the hills you want to see through a train window.",
    "sections": [
      [
        "Start with the station name",
        "If you’re staying in Nuwara Eliya, look for Nanu Oya on the rail timetable. For a ride into Ella, send Asantha the station names and travel date. Check seat availability before fixing the rest of that day."
      ],
      [
        "Where do the suitcases go?",
        "If your driver is meeting you at the other end, agree which bags travel by road. Keep your ticket and anything you’ll need on the train with you. Pick a meeting point outside Ella station and swap phone numbers in case the train runs late."
      ],
      [
        "The bridge photograph",
        "If you’re picturing a blue train rounding the curve at Nine Arches Bridge, allow a separate visit to a viewpoint. You can’t get that photograph from your seat. Leave a little slack in the morning in case the train is late."
      ],
      [
        "Keep the safari on a different morning",
        "If Yala comes next, work backwards from the jeep pick-up in Tissamaharama. Staying nearby the night before saves you an early drive down from the hills."
      ]
    ]
  },
  {
    "id": "south-coast",
    "title": "A few hours inside Galle Fort",
    "image": "galle",
    "intro": "Start at the lighthouse. By the time you walk back to it, the sun will have moved and the shady side of the street may have changed.",
    "sections": [
      [
        "Before lunch",
        "Walk inland along the lanes towards the old gates. Look at the depth of the verandas and the way the houses open straight onto the street. For a short visit, pick one lane to follow and leave the others for the way back."
      ],
      [
        "In the heat of the day",
        "This is the time for a long lunch. If you’re coming from a beach hotel, an afternoon drop-off can work just as well. You’ll have time for the shops before you walk back out onto the wall."
      ],
      [
        "Meeting your driver",
        "Choose a landmark together before you start walking. A photograph of the meeting point is useful if the streets are unfamiliar. From Mirissa, ask for a return quote and agree whether you want to leave before or after sunset."
      ]
    ]
  }
]
export const defaults={stops,tours,faq,guides,interests,home:{
  "title": "Let me show you",
  "second": "Sri Lanka.",
  "intro": "I’m Asantha. Tell me what drew you here, and I’ll plan a private tour around it."
},contact:{
  "phone": "94723755921",
  "email": "info@ceylonstorytrails.com",
  "address": "96/2, Boragodawatta, Minuwangoda"
},gallery:Object.keys(album),reviews:[],seo:{}}
