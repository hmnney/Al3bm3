-- Flags format fix (prepared 2027-01-02, NOT applied): Ahmed feedback - flags must SHOW the flag image,
-- not describe it in text. Replaces the 18 text-description flag rows (seed20261231-flags-*) with
-- 18 image questions (media2-flags-r1..r18), same countries re-tiered by familiarity
-- (250 famous / 500 fan-level / 750 obscure-or-confusable, 6 per tier), 750 multiple choice.
-- No answer duplicates vs the 102 existing media2 flags questions.
-- BEFORE applying: upload question-seeds/media2-files/flags/r1.jpg..r18.jpg to Storage
-- question-media/questions2/flags/r<n>.jpg (flag images from flagcdn.com w640).
BEGIN;
CREATE TABLE IF NOT EXISTS public.questions_backup_flags20270102 AS SELECT * FROM public.questions WHERE false;
ALTER TABLE public.questions_backup_flags20270102 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.questions_backup_flags20270102 FROM anon, authenticated;
DELETE FROM public.questions_backup_flags20270102 WHERE id IN ('seed20261231-flags-250-1','seed20261231-flags-250-2','seed20261231-flags-250-3','seed20261231-flags-250-4','seed20261231-flags-250-5','seed20261231-flags-250-6','seed20261231-flags-500-1','seed20261231-flags-500-2','seed20261231-flags-500-3','seed20261231-flags-500-4','seed20261231-flags-500-5','seed20261231-flags-500-6','seed20261231-flags-750-1','seed20261231-flags-750-2','seed20261231-flags-750-3','seed20261231-flags-750-4','seed20261231-flags-750-5','seed20261231-flags-750-6');
INSERT INTO public.questions_backup_flags20270102 SELECT * FROM public.questions WHERE id IN ('seed20261231-flags-250-1','seed20261231-flags-250-2','seed20261231-flags-250-3','seed20261231-flags-250-4','seed20261231-flags-250-5','seed20261231-flags-250-6','seed20261231-flags-500-1','seed20261231-flags-500-2','seed20261231-flags-500-3','seed20261231-flags-500-4','seed20261231-flags-500-5','seed20261231-flags-500-6','seed20261231-flags-750-1','seed20261231-flags-750-2','seed20261231-flags-750-3','seed20261231-flags-750-4','seed20261231-flags-750-5','seed20261231-flags-750-6');
DELETE FROM public.questions WHERE id IN ('seed20261231-flags-250-1','seed20261231-flags-250-2','seed20261231-flags-250-3','seed20261231-flags-250-4','seed20261231-flags-250-5','seed20261231-flags-250-6','seed20261231-flags-500-1','seed20261231-flags-500-2','seed20261231-flags-500-3','seed20261231-flags-500-4','seed20261231-flags-500-5','seed20261231-flags-500-6','seed20261231-flags-750-1','seed20261231-flags-750-2','seed20261231-flags-750-3','seed20261231-flags-750-4','seed20261231-flags-750-5','seed20261231-flags-750-6');
INSERT INTO public.questions (id,category,points,difficulty,question,question_type,option_a,option_b,option_c,option_d,answer,image,video) VALUES
('media2-flags-r1','flags',250,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'الصين','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r1.jpg',NULL),
('media2-flags-r2','flags',250,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'باكستان','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r2.jpg',NULL),
('media2-flags-r3','flags',250,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'ألمانيا','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r3.jpg',NULL),
('media2-flags-r4','flags',250,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'كندا','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r4.jpg',NULL),
('media2-flags-r5','flags',250,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'كوريا الجنوبية','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r5.jpg',NULL),
('media2-flags-r6','flags',250,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'جنوب أفريقيا','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r6.jpg',NULL),
('media2-flags-r7','flags',500,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'قبرص','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r7.jpg',NULL),
('media2-flags-r8','flags',500,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'نيبال','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r8.jpg',NULL),
('media2-flags-r9','flags',500,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'كازاخستان','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r9.jpg',NULL),
('media2-flags-r10','flags',500,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'ألبانيا','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r10.jpg',NULL),
('media2-flags-r11','flags',500,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'سريلانكا','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r11.jpg',NULL),
('media2-flags-r12','flags',500,'medium','لأي دولة هذا العلم؟','normal',NULL,NULL,NULL,NULL,'باراغواي','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r12.jpg',NULL),
('media2-flags-r13','flags',750,'hard','لأي دولة هذا العلم؟','multiple_choice','زامبيا','موزمبيق','ملاوي','زيمبابوي','موزمبيق','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r13.jpg',NULL),
('media2-flags-r14','flags',750,'hard','لأي دولة هذا العلم؟','multiple_choice','غواتيمالا','هندوراس','بليز','نيكاراغوا','بليز','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r14.jpg',NULL),
('media2-flags-r15','flags',750,'hard','لأي دولة هذا العلم؟','multiple_choice','كيريباتي','توفالو','فيجي','ناورو','كيريباتي','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r15.jpg',NULL),
('media2-flags-r16','flags',750,'hard','لأي دولة هذا العلم؟','multiple_choice','ليسوتو','بوتسوانا','ناميبيا','إسواتيني','إسواتيني','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r16.jpg',NULL),
('media2-flags-r17','flags',750,'hard','لأي دولة هذا العلم؟','multiple_choice','مالطا','بوتان','سريلانكا','منغوليا','بوتان','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r17.jpg',NULL),
('media2-flags-r18','flags',750,'hard','لأي دولة هذا العلم؟','multiple_choice','غرينادا','دومينيكا','سانت لوسيا','أنتيغوا وباربودا','دومينيكا','https://ywyyuhjkzznuycafftgr.supabase.co/storage/v1/object/public/question-media/questions2/flags/r18.jpg',NULL)
ON CONFLICT (id) DO NOTHING;
COMMIT;
