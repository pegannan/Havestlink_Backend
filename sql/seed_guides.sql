-- Starter post-harvest guides. Written as general guidance in plain words.
-- Check the advice and figures against the FAO / IITA / CSIR publications you use, then edit.
-- Re-running this file DELETES existing guides first, so only use it on a fresh database.
TRUNCATE guides RESTART IDENTITY;

INSERT INTO guides (title, crop, topic, body, sources) VALUES
($$Handling tomatoes in crates$$, 'Tomatoes', 'crate_handling', $$Use clean, ventilated plastic crates instead of sacks or deep baskets, which crush the fruit at the bottom.
- Fill crates to the top edge, not above it, so stacked crates do not press on the fruit.
- Handle gently: place the fruit in the crate, never pour or throw it.
- Sort out cracked, soft or diseased fruit before packing so it does not spoil the rest.
- Keep loaded crates in the shade while waiting for transport.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Storing tomatoes after harvest$$, 'Tomatoes', 'storage_conditions', $$Tomatoes keep best in a cool, shaded, well-ventilated place away from direct sun and rain.
- Harvest in the cool morning and do not leave crates in the sun.
- Fruit picked firm and just turning colour lasts longer than fully ripe fruit, so match ripeness to how far you must travel.
- Do not put unripe tomatoes in a fridge or very cold store. Temperatures below about 10°C can damage them and stop them ripening properly.
- Check daily and sell or remove soft fruit first.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Drying maize before storage$$, 'Maize', 'drying', $$Maize stored while still damp grows mould and can become unsafe to eat. Aim for grain dried to about 13% moisture before storing.
- Dry on a clean tarpaulin or raised platform, never on bare ground, and turn the grain often.
- Cover it quickly if rain threatens and bring it in at night.
- A simple field check is the salt test: shake a few grains with dry salt in a closed jar. If the salt sticks to the glass, the grain is usually still too damp.
- Remove broken, mouldy or insect-damaged grains before bagging.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Storing dry maize safely$$, 'Maize', 'storage_conditions', $$Once dry, protect maize from moisture, insects and rodents.
- Use clean, dry bags and stack them on pallets, away from walls and the floor.
- Airtight (hermetic) bags help keep out weevils without needing chemicals.
- Keep new grain separate from old grain, because old stock carries insects.
- Inspect the store regularly for damp patches, insects or mould, and keep the room clean and well roofed.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Drying cassava chips$$, 'Cassava', 'drying', $$Drying turns a perishable root into a product that keeps for months.
- Peel and wash the roots, then cut them into thin chips so they dry evenly.
- Spread the chips in a thin layer on a clean raised rack or tarpaulin in full sun and turn them regularly.
- Chips are dry when they snap cleanly and feel hard and brittle.
- Store dry chips in clean, dry sacks off the floor, away from damp and pests.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Cassava: sell or process quickly$$, 'Cassava', 'reducing_spoilage', $$Harvested cassava roots start to deteriorate within a few days, so timing matters.
- Harvest only what you can sell or process within a day or two.
- Avoid cutting, bruising or breaking roots, since damaged roots spoil sooner.
- Get roots to the buyer or processor the same day if you can.
- If no buyer is found in time, process into gari, flour or dried chips instead of letting the roots rot.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Storing yam tubers$$, 'Yam', 'storage_conditions', $$Healthy yam tubers can be stored for several weeks or longer in the right conditions.
- Harvest carefully to avoid cuts and bruises, because wounds let rot in.
- Store in a shaded, airy place such as a yam barn, with tubers not piled deep or crushed together.
- Keep them out of direct sun and rain.
- Check often and remove any tuber that is soft, rotting or sprouting heavily so it does not spread.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Plantain: ripening and storage$$, 'Plantain', 'storage_conditions', $$Plantain ripens quickly in warm, closed spaces.
- Keep bunches or fingers in a shaded, ventilated place and avoid piling them tightly.
- Handle with care: pressing and rubbing leave dark bruises that buyers reject.
- Ripe fruit speeds up ripening of the fruit next to it, so keep it apart from green plantain you want to hold.
- Cover loads on the road and avoid long waits in the sun.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Plantain: cutting losses$$, 'Plantain', 'reducing_spoilage', $$Plan sales around how fast your plantain is ripening.
- Sort by ripeness before taking it to market so each buyer gets what they want.
- Mark riper bunches as Sell Soon on HarvestLink so buyers act quickly.
- Offer a lower price on very ripe fruit rather than letting it spoil.
- Turn surplus ripe fruit into chips or flour if buyers are scarce.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Crates and loading for transport$$, 'General', 'crate_handling', $$Rough handling and heat cause much of the damage between farm and market.
- Use clean, ventilated crates and do not overload them or stack higher than they are designed for.
- Load heavy, firm produce at the bottom and delicate items on top.
- Cover loads to shade them and travel in the cooler hours of the day when possible.
- Wash and dry crates between uses, because old residue carries rot.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$),

($$Reducing losses at the market$$, 'General', 'reducing_spoilage', $$Perishable produce loses value every hour it waits.
- Keep produce in the shade, off the ground and out of the rain.
- Remove damaged items quickly so they do not spoil the rest.
- Sell the most perishable lots first.
- Update your listing as stock changes so buyers know what is still available.$$, $$Compiled from general post-harvest extension guidance (FAO, IITA, CSIR Food Research Institute). Verify against current publications.$$);