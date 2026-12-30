NELITH SUPER WEB 2027 — Setup
=============================

1. Supabase project එකක් සාදා SQL Editor එකට ගොස් supabase.sql හි code එක run කරන්න.
2. Supabase Dashboard > Project Settings > API වෙතින් Project URL සහ publishable (හෝ anon) key ලබාගන්න.
3. app.js හි SUPABASE_URL සහ SUPABASE_ANON_KEY අගයන් ඔබේ project අගයන්ගෙන් මාරු කරන්න.
   service_role / secret key එක browser code එකට කිසිවිටෙක දාන්න එපා.
4. index.html file එක browser එකෙන් open කරන්න. Email confirmation භාවිතා කරනවා නම්
   Supabase Authentication > URL Configuration යටතේ ඔබේ site URL එක සකසා ගන්න.
   Local testing සඳහා VS Code Live Server වැනි local web server එකක් භාවිතා කරන්න.
5. සාමාන්‍ය account එකක් register කර email එක confirm කරන්න.
6. ඔබව admin කරන්න, Supabase SQL Editor එකේ supabase.sql අවසානයේ ඇති admin
   INSERT query එකේ email එක ඔබේ verified email එකෙන් මාරු කර run කරන්න.

ආරක්ෂාව
-------
- Password සුරක්ෂිතව Supabase Auth විසින් හසුරුවයි.
- Admin role එක client එකෙන් ලබාදිය නොහැක; එය SQL Editor එකෙන් පමණක් පවරන්න.
- Row Level Security නිසා සාමාන්‍ය users හට තමන්ගේ role/profile පමණක් කියවිය හැක.
- Publishable/anon key එක client තුළ තිබීම සාමාන්‍යයි; service_role key එක රහසක්.
- Admin user ලැයිස්තුව පමණක් බලයි. Auth user disable/delete කිරීම සඳහා
  server-side Edge Function එකක් අවශ්‍ය බැවින් browser එකෙන් එය මෙහි කරන්නේ නැහැ.
- මෙය login/register සහ basic admin member list එකකි. සජීවී AI chatbot එකක්
  හෝ admin website editor එකක් මෙම files තුළ ඇතුළත් නොවේ.
