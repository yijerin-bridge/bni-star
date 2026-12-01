-- 피처 피드백 v2 양식 (정량 10문항 + 정성 4문항) 칸 추가
-- Supabase SQL Editor에서 한 번 실행하세요. 여러 번 실행해도 안전합니다.
-- 기존 응답(별점 6문항)은 form_version = 1 로 그대로 남습니다.
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS form_version INT DEFAULT 1;
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS writer_name TEXT;
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS a1 INT CHECK (a1 BETWEEN 1 AND 5);  -- 메시지
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS a2 INT CHECK (a2 BETWEEN 1 AND 5);  -- 구성
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS a3 INT CHECK (a3 BETWEEN 1 AND 5);  -- 근거
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS a4 INT CHECK (a4 BETWEEN 1 AND 5);  -- 전달력
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS a5 INT CHECK (a5 BETWEEN 1 AND 5);  -- 시간
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS b1 INT CHECK (b1 BETWEEN 1 AND 5);  -- 타깃
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS b2 INT CHECK (b2 BETWEEN 1 AND 5);  -- 차별성
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS b3 INT CHECK (b3 BETWEEN 1 AND 5);  -- 신뢰
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS b4 INT CHECK (b4 BETWEEN 1 AND 5);  -- 연상
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS b5 INT CHECK (b5 BETWEEN 1 AND 5);  -- 요청
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS referral_text    TEXT;    -- 연결 가능한 리퍼럴
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS referral_methods TEXT[];  -- 연결 방법
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS idea       TEXT;          -- 도움이 되는 아이디어
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS memorable  TEXT;          -- 가장 기억에 남는 한 가지
ALTER TABLE feature_feedback ADD COLUMN IF NOT EXISTS change_one TEXT;          -- 이것 하나만 바꾼다면
NOTIFY pgrst, 'reload schema';
