# Al Jazibiah Beauty Saloon

## Art direction

### Typography

Lancelot Regular sets the salon name, page titles, treatment names and numerals. The sweep of the J and the curled S echo the carved opening of a riad. Set Al Jazibiah large, with Beauty Saloon on a second, finer line. Krub Regular gives the captions, questions, links and reading text a clear open shape at 16px or larger. Noto Naskh Arabic at 500 carries only the joined, right-to-left Arabic name. All three ship as local WOFF2 subsets with notices in [fonts/licenses](fonts/licenses/).

### Layout signature

An eight-petal rosette drawn from the interlocking squares of a geometric screen sits at one edge of a centred masthead. Its smaller diamonds join the two scales of the cover inscription and mark the ends of thin gold rules. The photograph stays fully open to daylight above the title. The directory opens from the centre into an alabaster spread, with the treatment pages held together by the edges of a carved opening.

The story and invitation each have a tall arched window with a break at the shoulder. Read the five Home treatments across an uneven mosaic of portraits, with threading and waxing spanning the middle of the phone layout. The full treatment menu gives each choice a short description. Full 4:5 process prints alternate on the wide page. On phones the image comes first and a clay numeral leads the caption along a dotted line. Detail notes turn by hand. Care links follow the reader and the style photographs open at a larger scale.

An umber WhatsApp button anchors the light closing. Three link columns fold down on small screens, followed by the contact line and the name Al Jazibiah fading into sandstone between small rosettes. Only deliberate actions set the menu, controls and photographs in motion. Reduced motion keeps every change immediate.

### Surfaces and contrast

Warm alabaster #FAF6EF, pearl sand #F3EBDF and sandstone #EBE0D0 carry the page. The main ink is #2B1E16. Deep &#116;erracotta #8C482D and warm stone #5E5145 distinguish captions and supporting text. Burnt umber #3E2B1F carries the WhatsApp links. Muted gold #BFA06A and &#116;erracotta #C47F5E are decorative.

Deep &#116;erracotta on sandstone is the lowest text pair at 5.23:1. Alabaster on umber measures 12.41:1. The [local checks](README.md#local-verification) measure the palette, photo contrast and brightness separately.

## Salon details

- The [WhatsApp number](https://wa.me/971502430796) is linked from the salon’s own Maps listing. Asad should confirm the number with the owner before sharing. Each treatment message names its exact heading. Home asks to book a visit. Other links name the page. The primary telephone is [050 243 0796](tel:+971502430796). Only Contact and the footer show [Salon landline 06 531 7173](tel:+97165317173) and [Instagram](https://www.instagram.com/jazibiah.beauty/).
- Contact uses Malaka St, Hay Al Nahda, Sharjah. The shorter location is Al Nahda, Sharjah. [Directions and reviews](https://www.google.com/maps/search/?api=1&query=Al%20Jazibiah%20Beauty%20Saloon%20Hay%20Al%20Nahda%20Sharjah&query_place_id=ChIJcVZpHXdcXz4RUUtDCuiiZ4I) use the same verified place ID. The name <span lang="ar" dir="rtl">صالون الجاذبية للسيدات</span> is set in a local Noto Naskh Arabic subset in the Contact details and every footer.
- The closing section shows the Google rating once as plain text, without a review count. The salon confirms opening times on WhatsApp.

## Sections by page

The menu links to every page in the order below. Each opens with a photograph and ends with “Plan your visit” and the Big Wordmark footer. The floating WhatsApp link appears after the photograph leaves the screen. The treatment pages each include an enquiry link before the closing section.

| Page | Headings between the hero and closing section |
|---|---|
| [Home](index.html) | A moment at Al Jazibiah, The treatments, Before you take a seat, Back at home, Style inspiration |
| [Treatments](treatments.html) | On the salon menu, One visit, a few ideas |
| [Nails](treatments/nails.html) | The shape comes first, What’s included, At the nail table, Choosing a finish, Who it’s for, Nail care questions |
| [Facials](treatments/facials.html) | A softer pace, What’s included, From cloth to clay, How it feels, Who it’s for, Facial questions |
| [Threading & waxing](treatments/threading-and-waxing.html) | Where the arch turns, What’s included, Two ways to shape, In close detail, Who it’s for, Threading & waxing questions |
| [Hair](treatments/hair.html) | Where you wear your parting, What’s included, From basin to brush, Movement in the hair, Who it’s for, Hair questions |
| [Moroccan bath](treatments/moroccan-bath.html) | The warmth of a hammam, What’s included, A bathing ritual, Hammam essentials, Who it’s for, Moroccan bath questions |
| [Your visit](your-visit.html) | Eight steps through a visit, Something to ask first? |
| [Care guide](care-guide.html) | Care after your visit, After a particular treatment |
| [Style inspiration](style-inspiration.html) | Line and curve, Colour in the light, Clay and copper |
| [About](about.html) | Al Jazibiah in Sharjah, A look you recognise, Time at the salon |
| [FAQ & booking](faq.html) | Booking at Al Jazibiah, Before you come in |
| [Contact](contact.html) | Al Jazibiah Beauty Saloon, A note with your message |

[404.html](404.html) uses a light directory in place of the opening photo. It links to the same 13 pages and keeps the contact section and footer.

## Image handling

- The [images](images/) folder holds responsive WebPs for 32 photographic subjects. Home changes from a 9:16 portrait to a 16:9 landscape at 768px. The other portraits use a 4:5 crop and the two detail studies are square.
- The treatment covers centre the nail brush, mask, brow thread, dryer and glove. Other pages open on interiors and still lifes. The photographs illustrate treatments and settings without identifying salon staff or customers.
- The phone Home crop favours the carved screen. The invitation shows the left side of the arches. On Contact, the same arches fill the hero and the invitation uses the styling stations instead.
- The second Hair step keeps a close crop on the oil, parting and hand. Keep this framing if the photograph is replaced.
- The [WhatsApp preview](images/whatsapp-preview.jpg) uses the wide Home photograph. Open Graph and Twitter share this 1200 × 630 JPEG.

## Page and image map

The order follows the markup. Each word after the hero is a separate image slot. The viewer moves an existing image into the enlarged view.

| Page | Hero | Body images in order | Closing |
|---|---|---|---|
| [Home](index.html) | hero-mobile / hero-wide | about-salon, svc-nails, svc-facials, svc-threading, svc-hair, svc-moroccan, step-consult, step-hair-blow, detail-2 | closing |
| [Treatments](treatments.html) | gallery-1 | svc-nails, svc-facials, svc-threading, svc-hair, svc-moroccan | closing |
| [Nails](treatments/nails.html) | svc-nails | step-nail-soak, step-nail-cuticle, step-nail-paint, step-pedi | closing |
| [Facials](treatments/facials.html) | svc-facials | step-fa-cleanse, step-fa-steam, step-fa-mask | closing |
| [Threading & waxing](treatments/threading-and-waxing.html) | svc-threading | step-th-thread, step-th-wax, step-th-soothe, detail-1 | closing |
| [Hair](treatments/hair.html) | svc-hair | step-hair-wash, step-hair-oil, step-hair-blow | closing |
| [Moroccan bath](treatments/moroccan-bath.html) | svc-moroccan | step-mb-soap, step-mb-wrap, towel-tray | closing |
| [Your visit](your-visit.html) | towel-tray | step-welcome, step-consult, step-nail-soak, step-fa-cleanse, step-th-thread, step-hair-wash, step-mb-wrap, treatment-room | closing |
| [Care guide](care-guide.html) | guide-care | detail-2, step-th-soothe | closing |
| [Style inspiration](style-inspiration.html) | step-mb-soap | gallery-1, step-nail-paint, step-hair-blow, detail-2, step-fa-mask, step-pedi | closing |
| [About](about.html) | about-salon | gallery-1 | closing |
| [FAQ & booking](faq.html) | treatment-room | Text and booking controls | closing |
| [Contact](contact.html) | closing | Text and booking controls | about-salon |

## Slot inventory

| Slot | Largest WebP | Photograph and alternative text |
|---|---|---|
| hero-mobile | 720 × 1280 | Patterned light crosses a plaster arch, clay bowls, rolled towels and pampas grass. |
| hero-wide | 1280 × 720 | Carved arches and oak styling stations along a pale stone floor in patterned sunlight. |
| svc-nails | 864 × 1080 | A brush lays warm &#116;erracotta polish on a nail beside a clay bowl of petals. |
| svc-facials | 864 × 1080 | A woman in a sand tunic brushes pale clay onto a cheek beside a white towel. |
| svc-threading | 864 × 1080 | Twisted cotton draws a line above a closed eye as a beautician shapes the brow. |
| svc-hair | 864 × 1080 | A round brush moves through long dark hair during a blow-dry. |
| svc-moroccan | 864 × 1080 | A textured glove passes along a forearm beside a steaming clay bowl. |
| step-nail-soak | 864 × 1080 | Hands soak in a shallow bowl of water scattered with rose petals. |
| step-nail-cuticle | 864 × 1080 | A wooden stick gently eases a cuticle back above a folded towel. |
| step-nail-paint | 864 × 1080 | A small brush lays a coat of warm nude polish on a fingernail beside a clay dish. |
| step-pedi | 864 × 1080 | Feet rest among petals in a hammered copper basin as hands reach towards the water. |
| step-fa-cleanse | 864 × 1080 | A cotton pad passes across a forehead below the edge of a white towel. |
| step-fa-steam | 864 × 1080 | A fine mist drifts over a reclining face with the hair wrapped in a towel. |
| step-fa-mask | 864 × 1080 | A flat brush smooths pale clay along the jaw under a closed eye. |
| step-th-thread | 864 × 1080 | Cotton thread crosses the arch of a brow above a closed eye. |
| step-th-wax | 864 × 1080 | A gloved hand uses a wooden spatula to spread amber wax on a forearm. |
| step-th-soothe | 864 × 1080 | Fingertips smooth clear gel over a forearm beside a small clay dish. |
| step-hair-wash | 864 × 1080 | Hands work lather through long dark hair at a sand-coloured basin. |
| step-hair-oil | 576 × 720 | A drop of oil falls beside a parting held open in dark hair. |
| step-hair-blow | 864 × 1080 | A round brush lifts a glossy section of hair in the air from a dryer. |
| step-mb-soap | 864 × 1080 | Dark olive soap, pale clay and a copper water bowl on a warm stone ledge. |
| step-mb-wrap | 864 × 1080 | A woman in a white robe rests on a cushioned stone bench next to a glass of mint tea. |
| step-welcome | 864 × 1080 | Two women greet each other across a sandstone reception desk beside dried pampas. |
| step-consult | 864 × 1080 | A woman holds out a wooden tray of warm nail colours to a seated visitor. |
| towel-tray | 864 × 1080 | Rolled towels, petals, a carafe of rose water and a pumice stone on a ledge. |
| treatment-room | 864 × 1080 | A treatment bed beneath a carved arch with a low clay table alongside. |
| about-salon | 864 × 1080 | Round mirrors and oak styling stations along a pale stone floor. |
| guide-care | 864 × 1080 | Amber bottles, a dish of clay, pumice and dried lavender on sandstone. |
| detail-1 | 1024 × 1024 | White cotton thread on a spool beside fine steel tweezers on sand-coloured linen. |
| detail-2 | 1024 × 1024 | &#84;erracotta, sand and nude nail colours on stone among dried rose petals. |
| gallery-1 | 864 × 1080 | A round mirror inside an arch beside a clay cup of brushes and dried pampas. |
| closing | 864 × 1080 | Pendant lamps glow between alabaster arches above oak tables. |
