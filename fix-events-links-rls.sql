-- Good Soul fix, 22 Dec 2026: structured event descriptions with full
-- clickable source URLs + author-only update/delete RLS for posts/events.
-- Run in Supabase dashboard -> SQL Editor. Safe to re-run.

-- 1) RLS: authors may update/delete ONLY their own posts and events.
drop policy if exists "edit own posts" on public.posts;
create policy "edit own posts" on public.posts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "delete own posts" on public.posts;
create policy "delete own posts" on public.posts
  for delete using (auth.uid() = user_id);
drop policy if exists "edit own events" on public.events;
create policy "edit own events" on public.events
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "delete own events" on public.events;
create policy "delete own events" on public.events
  for delete using (auth.uid() = user_id);

-- 2) The 12 events shared 22 Dec 2026: structured labelled lines,
--    full source URL, contact with the same clickable link.
update public.events set
  description = E'About: Free blanket distribution for people in need this winter.\nOrganiser: CarePromise Foundation\nLocation: Delhi (exact spot on organiser page)\nDate/time: 25 December 2026, 4:00 pm\nSource: https://www.carepromisefoundation.org/news-and-updates\nHow to join: Contact via organiser website https://www.carepromisefoundation.org/news-and-updates',
  contact = 'Contact via organiser website: https://www.carepromisefoundation.org/news-and-updates'
where title = 'Care Promise Winter Care Blanket Distribution';

update public.events set
  description = E'About: Mega tree plantation drive; free cloth bags and herbal saplings will be distributed.\nOrganiser: ExNoRa Greater Chennai, Lions Club of Central Madras, National Green Corps – Chennai\nLocation: Vivekanantha Street, North Usman Road, T. Nagar, Chennai\nDate/time: 1 January 2027, 8:00 am\nSource: https://www.facebook.com/permalink.php?story_fbid=pfbid0hD1K1r2h81HERmmanFc575WcoseJYhGLFsFyYyZpzXcutp3RSk5PWMHDZbCsjkcl&id=100004635125943\nHow to join: Walk in at the venue.',
  contact = 'Walk in at Vivekanantha St, North Usman Rd, T Nagar, Chennai'
where title = 'Mega Tree Plantation Drive Chennai';

update public.events set
  description = E'About: Donate blood, save lives. 80 camps across Chennai for National Youth Day. Ages 18-65, minimum 45 kg.\nOrganiser: Run for Blood Chennai\nLocation: 80 camps across Chennai (e.g. Chrompet, Nehru Nagar)\nDate/time: 3 January 2027, 9:00 am-1:00 pm\nSource: https://www.instagram.com/p/DhOl8e4ynwR/\nHow to join: Register via the organiser link https://www.instagram.com/p/DhOl8e4ynwR/',
  contact = 'Register via organiser: https://www.instagram.com/p/DhOl8e4ynwR/'
where title = 'Chennai Mega Blood Donation Camp 2.0';

update public.events set
  description = E'About: Mega voluntary blood donation camp, free for all eligible donors.\nOrganiser: Lakshmi Taru Foundation with Swami Vivekanand Medical Mission\nLocation: Ved Prakash Jindal Park, Road 77, West Punjabi Bagh, opposite Presidium School, Delhi\nDate/time: 3 January 2027, 9:00 am-5:00 pm\nSource: https://www.facebook.com/vipin.garg.374/posts/pfbid02CGkL8g8RKZwWkN78ziHX2kMd8fuvVAQCY5SGdrR5fVGSLjz9dkZeCXHdFxEofCwkl\nHow to join: Walk in at the venue.',
  contact = 'Walk in at Ved Prakash Jindal Park, Road 77, West Punjabi Bagh, Delhi'
where title = 'Mega Blood Donation Camp West Punjabi Bagh';

update public.events set
  description = E'About: Free health check-up camp - eye, dental, physiotherapy, BP/sugar and blood tests. Open to all.\nOrganiser: ARQ Care Foundation\nLocation: Near City Nursing Home, A-Block, Thokar No. 6, Shaheen Bagh, Delhi\nDate/time: 3 January 2027, 12:00-4:00 pm\nSource: https://www.instagram.com/p/Dg-N5DeSqPW/\nHow to join: Via organiser https://www.instagram.com/p/Dg-N5DeSqPW/ or attend at the location.',
  contact = 'Via organiser https://www.instagram.com/p/Dg-N5DeSqPW/ or attend at the location'
where title = 'Free Medical Check-up Camp Shaheen Bagh';

update public.events set
  description = E'About: Blood donation camp with free lab tests for attendees.\nOrganiser: C-M WellCare Lab\nLocation: Govt. Senior Secondary School, Devaliya, Jaipur\nDate/time: 3 January 2027, 9:00 am-5:00 pm\nSource: https://www.instagram.com/p/DhPVz0hGCWZ/\nHow to join: Via organiser https://www.instagram.com/p/DhPVz0hGCWZ/ or attend at the location.',
  contact = 'Via organiser https://www.instagram.com/p/DhPVz0hGCWZ/ or attend at the location'
where title = 'Blood Donation Camp Devaliya Jaipur';

update public.events set
  description = E'About: Opening of a hostel for visually impaired girls and free computer/AI training centre.\nOrganiser: Divyangjan Sahyogam Foundation\nLocation: Burari, Delhi\nDate/time: 4 January 2027\nSource: https://www.divyangjan.org/\nHow to join: Contact via organiser website https://www.divyangjan.org/',
  contact = 'Contact via organiser website: https://www.divyangjan.org/'
where title = 'Girls Hostel and Free Computer AI Training Opening';

update public.events set
  description = E'About: Mega voluntary blood donation and free health check-up camp, open to all.\nOrganiser: Shree Hanuman Seva Sansthan\nLocation: MIG-D/110 Community Hall, Harmu Housing Colony, Ranchi\nDate/time: 5 January 2027, 9:30 am-3:30 pm\nSource: https://shreehanumansevasansthan.com/events\nHow to join: Via organiser website https://shreehanumansevasansthan.com/events or attend at the location.',
  contact = 'Via organiser website https://shreehanumansevasansthan.com/events or attend at the location'
where title = 'Mega Blood Donation and Free Health Check-up Ranchi';

update public.events set
  description = E'About: Annual volunteer medical outreach - free consultations, screening and specialist care.\nOrganiser: Indian Muslim Relief & Charities (IMRC)\nLocation: Hyderabad (camp locations on organiser page)\nDate/time: 14-24 January 2027\nSource: https://www.imrcusa.org/india-health-initiative/\nHow to join: Contact via organiser website https://www.imrcusa.org/india-health-initiative/',
  contact = 'Contact via organiser website: https://www.imrcusa.org/india-health-initiative/'
where title = 'India Health Initiative Medical Camps Hyderabad';

update public.events set
  description = E'About: Free vegetable khichdi distribution for 500+ children and people in need.\nOrganiser: CarePromise Foundation\nLocation: Delhi (exact spot on organiser page)\nDate/time: 14 January 2027, 11:00 am\nSource: https://www.carepromisefoundation.org/news-and-updates\nHow to join: Contact via organiser website https://www.carepromisefoundation.org/news-and-updates',
  contact = 'Contact via organiser website: https://www.carepromisefoundation.org/news-and-updates'
where title = 'Care Promise Ann Seva Khichdi Distribution';

update public.events set
  description = E'About: Community voluntary blood donation camp.\nOrganiser: Local Committee (Madav Das, President)\nLocation: 16, Harinath De Road, near Dinendra Street, Kolkata\nDate/time: 17 January 2027, 10:00 am onwards\nSource: https://www.facebook.com/madhav.das.204893/posts/pfbid02XfigfR6T6fhWQrmEsXCtxJQ2ysYpCZvZ766kagcxouBQHMpwDrorVsnpQctSbg2fl\nHow to join: Walk in at the venue.',
  contact = 'Walk in at 16 Harinath De Road, near Dinendra St, Kolkata'
where title = 'Voluntary Blood Donation Camp Kolkata';

update public.events set
  description = E'About: Annual Republic Day blood donation drive. All blood groups needed.\nOrganiser: Jindadil JD\nLocation: Sardhav Village, Gandhinagar\nDate/time: 26 January 2027 (Republic Day)\nSource: https://www.instagram.com/reel/DhIfksWnP2i/\nHow to join: Register via organiser https://www.instagram.com/reel/DhIfksWnP2i/',
  contact = 'Register via organiser: https://www.instagram.com/reel/DhIfksWnP2i/'
where title = 'Jindadil Annual Blood Donation Drive Gandhinagar';
