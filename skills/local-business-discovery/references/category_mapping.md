# Category → OpenStreetMap Tag Mapping

OpenStreetMap tags businesses with `key=value` pairs (mainly `shop=*`, `amenity=*`,
`office=*`, `craft=*`, `healthcare=*`). Overpass queries need the right tag(s) to
find a category. This file maps common natural-language categories to their tags.

Match the user's category against this table (case-insensitive, fuzzy match on
keywords). If nothing matches, fall back to a generic Overpass name-text search
(see `scripts/overpass_search.py::fallback_query`) and tell the user the category
wasn't in the known list so results may be less precise.

| User says (examples)                  | OSM tag(s) to query                                  |
|----------------------------------------|-------------------------------------------------------|
| dentist, dental clinic                 | `amenity=dentist`                                     |
| doctor, clinic, physician              | `amenity=doctors`                                      |
| hospital                               | `amenity=hospital`                                     |
| pharmacy, chemist, drugstore           | `amenity=pharmacy`                                      |
| restaurant                             | `amenity=restaurant`                                    |
| cafe, coffee shop                      | `amenity=cafe`                                          |
| bar, pub                               | `amenity=bar` / `amenity=pub`                            |
| fast food                              | `amenity=fast_food`                                      |
| bakery                                 | `shop=bakery`                                            |
| gym, fitness center                    | `leisure=fitness_centre`                                 |
| yoga studio                            | `leisure=fitness_centre` + name filter, or `sport=yoga`  |
| salon, hair salon, beauty salon        | `shop=hairdresser` / `shop=beauty`                       |
| spa                                    | `leisure=spa` / `shop=beauty`                            |
| plumber                                | `craft=plumber` / `office=company` + trade=plumber       |
| electrician                            | `craft=electrician`                                      |
| lawyer, law firm, attorney             | `office=lawyer`                                          |
| accountant                             | `office=accountant`                                      |
| real estate agent                      | `office=estate_agent`                                    |
| hotel                                  | `tourism=hotel`                                          |
| guest house / bnb                      | `tourism=guest_house`                                    |
| supermarket, grocery                   | `shop=supermarket` / `shop=grocery`                      |
| convenience store                      | `shop=convenience`                                       |
| bank                                   | `amenity=bank`                                           |
| atm                                    | `amenity=atm`                                            |
| car repair, mechanic, auto repair      | `shop=car_repair`                                        |
| car dealer                             | `shop=car`                                               |
| gas station, petrol pump               | `amenity=fuel`                                           |
| school                                 | `amenity=school`                                         |
| veterinarian, vet clinic               | `amenity=veterinary`                                     |
| tattoo studio                          | `shop=tattoo`                                            |
| pet store                              | `shop=pet`                                               |
| bookstore                              | `shop=books`                                             |
| clothing store, boutique               | `shop=clothes`                                           |
| electronics store                      | `shop=electronics`                                       |
| florist                                | `shop=florist`                                           |
| laundry, dry cleaner                   | `shop=laundry` / `shop=dry_cleaning`                     |
| co-working space                       | `office=coworking`                                       |
| photography studio                     | `shop=photo` / `craft=photographer`                      |

## Notes

- Some categories map to more than one tag — query all of them and dedupe by
  OSM id.
- Overpass has no native "website=yes/no" filter reliability issue: some
  businesses have a `contact:website` tag instead of `website`. Check both when
  determining "has website".
- OSM coverage varies heavily by region. Dense in Europe/US city centers,
  sparser in many parts of India, Southeast Asia, Africa. Always tell the user
  the result count is bounded by OSM's mapping coverage in that area, not
  ground truth.
