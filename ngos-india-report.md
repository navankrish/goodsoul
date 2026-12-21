# Good Soul — Verified NGOs across India report

Date: 21 Dec 2026

Total verified NGOs in ngos-india.csv: **361** (100 existing Tamil Nadu re-verified + 261 new from other states/UTs, after removing 8 duplicate national-NGO rows). Plus existing SayTrees in DB = 362 expected live total.

Every included NGO has an official website checked working: http-ok 336, search-confirmed 25. 403/406 bot-blocked sites were kept only where search confirms the official site is live (verified_method search-confirmed). Dead/non-working websites were excluded during research and are not in the CSV.

## Counts per cause

| Cause | NGOs |
|---|---|
| Food | 28 |
| Children/Education | 49 |
| Elderly | 30 |
| Animals | 31 |
| Environment | 42 |
| Health/Medical | 37 |
| Women empowerment | 44 |
| Disability | 35 |
| Clothing/Relief | 21 |
| Rural development | 44 |

Top-10-per-cause nationally is covered: every cause has well over 10 verified NGOs nationally, including national leaders (Akshaya Patra, Robin Hood Army, CRY, Pratham, Teach For India, HelpAge India, Goonj, SEWA, BAIF, Gram Vikas, etc. where included by region).

## Counts per state / UT (all 28 states + 8 UTs)

| State/UT | NGOs |
|---|---|
| Andhra Pradesh | 11 |
| Arunachal Pradesh | 5 |
| Assam | 8 |
| Bihar | 10 |
| Chhattisgarh | 10 |
| Goa | 6 |
| Gujarat | 10 |
| Haryana | 11 |
| Himachal Pradesh | 5 |
| Jharkhand | 10 |
| Karnataka | 8 |
| Kerala | 11 |
| Madhya Pradesh | 10 |
| Maharashtra | 19 |
| Manipur | 4 |
| Meghalaya | 4 |
| Mizoram | 3 |
| Nagaland | 4 |
| Odisha | 10 |
| Punjab | 11 |
| Rajasthan | 12 |
| Sikkim | 3 |
| Tamil Nadu | 100 |
| Telangana | 11 |
| Tripura | 5 |
| Uttar Pradesh | 11 |
| Uttarakhand | 6 |
| West Bengal | 10 |
| Andaman & Nicobar Islands | 3 |
| Chandigarh | 4 |
| Dadra & Nagar Haveli and Daman & Diu | 2 |
| Delhi | 9 |
| Jammu & Kashmir | 5 |
| Ladakh | 5 |
| Lakshadweep | 2 |
| Puducherry | 3 |

Missing states/UTs: none — all 36 covered.

## Removals — broken websites

**None removed from existing Tamil Nadu list.** Re-verification of all 100: 99 http-ok (97×200, 2×307 WAF challenge), 1 search-confirmed (Dignity Foundation — curl empty reply, search crawl 1 day ago confirms live). Questionable sites Ayyamittu Unn, Wildlife Trust of India, Arulagam, Keystone, Sankara Eye, Erode Cancer, RAID Hosur, DHAN, COODU all returned HTTP 200 on re-check with browser UA (earlier 403/406 was bot/proxy blocking, sites work in a browser).

Excluded during new research for dead/non-working websites (not added): Vatsalya Lucknow, Invisible Hands Foundation Chandigarh, BNHS (503), Goa Animal Welfare Trust, Charutar Arogya Mandal, Bharatiya Adim Jati Sevak Sangh, Setco Foundation, Skills Shala Foundation, Prayas Raipur, Zoram Entu Pawl, Ferrando Integrated Women Development Centre (520), Sikkim Divyang Sahayata Samiti.

## Thin coverage and why

- Manipur: 4
- Meghalaya: 4
- Mizoram: 3
- Nagaland: 4
- Sikkim: 3
- Andaman & Nicobar Islands: 3
- Chandigarh: 4
- Dadra & Nagar Haveli and Daman & Diu: 2
- Lakshadweep: 2
- Puducherry: 3

Thin UT/small-state coverage is genuine: Lakshadweep (2), Dadra & Nagar Haveli and Daman & Diu (2), Puducherry (3), Andaman & Nicobar (3), Mizoram (3), Sikkim (3), Chandigarh (4), Manipur/Meghalaya/Nagaland (4 each) have few NGOs with working official websites; many local trusts appear only in directories (NGO Darpan/Justdial) with no official site, and several candidates were excluded for dead sites. Nothing was invented to fill quotas. Clothing/Relief is the thinnest cause in several regions for the same reason.

## Duplicate national NGOs merged

- Goonj (Delhi row merged into Tamil Nadu row, name is unique in DB)
- HelpAge India (Delhi row merged into Tamil Nadu row, name is unique in DB)
- Robin Hood Army (Delhi row merged into Tamil Nadu row, name is unique in DB)
- The Akshaya Patra Foundation (Karnataka row merged into Tamil Nadu row, name is unique in DB)
- Goonj (Karnataka row merged into Tamil Nadu row, name is unique in DB)
- Child Rights and You (CRY) (Maharashtra row merged into Tamil Nadu row, name is unique in DB)
- Teach For India (Maharashtra row merged into Tamil Nadu row, name is unique in DB)
- Dignity Foundation (Maharashtra row merged into Tamil Nadu row, name is unique in DB)

Little Drops (Chennai, elderly) and Little Drops NGO (Jharkhand, children) are different organisations with different websites; both kept with distinct names.
