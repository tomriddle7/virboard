import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  elementLabels,
  elementShortLabels,
  generateVtuberNames,
  getAllVtuberSurnames,
  getSurnameKey,
  mbtiWeights,
} from '@/utils/naming';
import type {
  ElementKey,
  NamingGender,
  NamingStyle,
  VtuberNamingResult,
} from '@/utils/naming';

const STYLE_LABELS: Record<NamingStyle, string> = {
  korean: '한국풍 (KR)',
  japanese: '일본풍 (JP)',
  western: '서양풍 (EN)',
};

export default function VTuberNamingPoC() {
  const [birthDate, setBirthDate] = useState('2000-05-15');
  const [birthTime, setBirthTime] = useState('12:00');
  const [debutDate, setDebutDate] = useState('');
  const [gender, setGender] = useState<NamingGender>('female');

  const [style, setStyle] = useState<NamingStyle>('japanese');
  const [fixedSurnameKey, setFixedSurnameKey] = useState('');

  const [characterAttribute, setCharacterAttribute] = useState<'auto' | ElementKey>('auto');
  const [mbti, setMbti] = useState('');

  const [requireLuckyJung, setRequireLuckyJung] = useState(true);
  const [requireAll4GyeokLucky, setRequireAll4GyeokLucky] = useState(false);
  const [requireYinYang, setRequireYinYang] = useState(true);
  const [requirePhoneticSangsaeng, setRequirePhoneticSangsaeng] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<VtuberNamingResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const availableSurnames = useMemo(() => {
    return getAllVtuberSurnames().filter((s) => s.style === style);
  }, [style]);

  const handleStyleChange = (nextStyle: NamingStyle) => {
    setStyle(nextStyle);
    setFixedSurnameKey('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await generateVtuberNames({
        birthDate,
        birthTime,
        debutDate: debutDate || undefined,
        gender,
        surnameStyle: style,
        surnameCategory: 'all',
        fixedSurnameKey: fixedSurnameKey || undefined,
        firstNameStyle: style,
        characterAttribute,
        mbti: mbti || undefined,
        requireLuckyJung,
        requireAll4GyeokLucky,
        requireYinYang,
        requirePhoneticSangsaeng,
        limit: 60,
      });
      setResult(res);
    } catch (err) {
      console.error(err);
      setErrorMsg('작명 분석 중 오류가 발생했습니다. 날짜 형식을 확인해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // 클립보드 권한 없는 환경 무시
    }
  };

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6 text-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">버튜버 작명 엔진 (PoC)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            사주 용신·81수리 4격·음양조화·발음오행 기반 버튜버 이름 조합 실증
          </p>
        </div>
        <Link
          to="/naming/appraisal"
          className="text-sm underline text-blue-600 dark:text-blue-400"
        >
          이름 감정기(Beta)로 이동 →
        </Link>
      </header>

      {/* 입력 폼 */}
      <form
        onSubmit={handleSubmit}
        className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4 bg-white dark:bg-slate-900"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="namingStyle" className="block text-xs font-semibold mb-1">
              이름 풍 (Style)
            </label>
            <select
              id="namingStyle"
              value={style}
              onChange={(e) => handleStyleChange(e.target.value as NamingStyle)}
              className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-900 text-sm"
            >
              {Object.entries(STYLE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="birthDate" className="block text-xs font-semibold mb-1">
              캐릭터 생일
            </label>
            <input
              id="birthDate"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-transparent text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor="debutDate" className="block text-xs font-semibold mb-1">
              데뷔(예정)일 (선택)
            </label>
            <input
              id="debutDate"
              type="date"
              value={debutDate}
              onChange={(e) => setDebutDate(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-transparent text-sm"
            />
          </div>

          <div>
            <label htmlFor="gender" className="block text-xs font-semibold mb-1">
              성별 기준
            </label>
            <select
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as NamingGender)}
              className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-900 text-sm"
            >
              <option value="female">여성 (female + neutral)</option>
              <option value="male">남성 (male + neutral)</option>
              <option value="neutral">중성 (neutral)</option>
            </select>
          </div>

          <div>
            <label htmlFor="characterAttribute" className="block text-xs font-semibold mb-1">
              세계관 속성 (오행 우선순위)
            </label>
            <select
              id="characterAttribute"
              value={characterAttribute}
              onChange={(e) => setCharacterAttribute(e.target.value as 'auto' | ElementKey)}
              className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-900 text-sm"
            >
              <option value="auto">자동 (사주 용신 + MBTI 기반)</option>
              {Object.entries(elementLabels).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mbti" className="block text-xs font-semibold mb-1">
              MBTI (선택)
            </label>
            <select
              id="mbti"
              value={mbti}
              onChange={(e) => setMbti(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-900 text-sm"
            >
              <option value="">선택 안함</option>
              {Object.keys(mbtiWeights).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <details className="border-t border-slate-200 dark:border-slate-800 pt-3">
          <summary className="cursor-pointer text-xs font-semibold text-slate-500 select-none">
            세부 설정 열기 (탄생 시각 · 특정 성씨 지정 · 성명학 필터)
          </summary>

          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="birthTime" className="block text-xs font-semibold mb-1">
                  탄생 시각
                </label>
                <input
                  id="birthTime"
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-transparent text-sm"
                />
              </div>

              <div>
                <label htmlFor="fixedSurname" className="block text-xs font-semibold mb-1">
                  특정 성씨 지정 (선택)
                </label>
                <select
                  id="fixedSurname"
                  value={fixedSurnameKey}
                  onChange={(e) => setFixedSurnameKey(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="">자동 (오행 추천 성씨)</option>
                  {availableSurnames.map((s) => {
                    const key = getSurnameKey(s);
                    return (
                      <option key={key} value={key}>
                        {s.name}
                        {s.kanji && s.name !== s.kanji ? `(${s.kanji})` : ''} - {s.kr} [{s.strokes}획]
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireLuckyJung}
                  onChange={(e) => setRequireLuckyJung(e.target.checked)}
                />
                <span>정격(총획) 대길수 필터</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireAll4GyeokLucky}
                  onChange={(e) => setRequireAll4GyeokLucky(e.target.checked)}
                />
                <span>4격(원·형·이·정) 전체 대길수 필터</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireYinYang}
                  onChange={(e) => setRequireYinYang(e.target.checked)}
                />
                <span>음양조화(홀/짝 혼합) 필터</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requirePhoneticSangsaeng}
                  onChange={(e) => setRequirePhoneticSangsaeng(e.target.checked)}
                />
                <span>한글 초성 발음오행 상생 필터</span>
              </label>
            </div>
          </div>
        </details>

        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold rounded hover:opacity-90 disabled:opacity-50"
        >
          {isLoading ? '계산 중...' : '이름 생성하기'}
        </button>
      </form>

      {errorMsg && (
        <div className="p-3 border border-red-300 bg-red-50 text-red-700 text-sm rounded">
          {errorMsg}
        </div>
      )}

      {/* 분석 및 추천 결과 */}
      {result && (
        <section className="space-y-4">
          {/* 사주 & 오행 요약 */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50 dark:bg-slate-900/60 text-sm space-y-2">
            {result.saju && (
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span>
                  <strong>사주 4주:</strong> {result.saju.pillars.year}년 {result.saju.pillars.month}월{' '}
                  {result.saju.pillars.day}일 {result.saju.pillars.hour}시
                </span>
                <span>
                  <strong>제1용신:</strong> {elementShortLabels[result.birthPrimaryElement]}
                </span>
                {result.birthSecondaryElement && (
                  <span>
                    <strong>제2용신:</strong> {elementShortLabels[result.birthSecondaryElement]}
                  </span>
                )}
                {result.debutPrimaryElement && (
                  <span>
                    <strong>데뷔일 용신:</strong> {elementShortLabels[result.debutPrimaryElement]}
                  </span>
                )}
              </div>
            )}

            {result.saju?.yongShen.reasoning && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong>용신 도출 근거:</strong> {result.saju.yongShen.reasoning}
              </p>
            )}

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
              <span>
                <strong>최종 타겟 오행:</strong> 1순위 {elementShortLabels[result.targetElement]} / 2순위{' '}
                {elementShortLabels[result.secondaryTargetElement]}
              </span>
              <span>
                <strong>오행 점수:</strong>{' '}
                {(Object.entries(result.elementScores) as [ElementKey, number][])
                  .map(([k, v]) => `${elementShortLabels[k]}:${v}`)
                  .join(' · ')}
              </span>
            </div>

            <p className="text-sm font-semibold pt-1">
              조건을 만족하는 버튜버 이름 조합은 총 {result.totalMatched}개입니다. (상위{' '}
              {result.candidates.length}개 표시)
            </p>
          </div>

          {result.candidates.length === 0 ? (
            <div className="p-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-center text-sm text-slate-500">
              선택한 성명학 필터 조건에 일치하는 조합이 없습니다. &lsquo;4격 전체 대길수 필터&rsquo;나
              &lsquo;발음오행 상생 필터&rsquo; 체크를 해제하고 다시 시도해 보세요.
            </div>
          ) : (
            <div className="space-y-2">
              {result.candidates.map((item, idx) => (
                <details
                  key={item.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-white dark:bg-slate-900 text-sm"
                >
                  <summary className="cursor-pointer flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-xs text-slate-400">#{idx + 1}</span>
                      <span className="font-bold text-base">{item.fullNameDisplay}</span>
                      <span className="text-slate-600 dark:text-slate-300">{item.fullNameKr}</span>
                      <span className="text-xs text-slate-400">({item.fullNameRomaji})</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        성:{elementShortLabels[item.surname.element]} / 명:
                        {elementShortLabels[item.firstName.element]}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        정격 {item.suri.jung.num}획({item.suri.jung.grade})
                      </span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">
                        {item.score}점
                      </span>
                    </div>
                  </summary>

                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div>
                      <strong>의미:</strong> [성씨] {item.surname.meaning} / [이름]{' '}
                      {item.firstName.meaning}
                    </div>
                    <div>
                      <strong>획수 및 음양조화:</strong> [{item.strokeList.join(' - ')}] →{' '}
                      {item.strokeList.map((n) => (n % 2 === 0 ? '음' : '양')).join('-')} (
                      {item.yinYangBalanced ? '조화 적합' : '단일 음/양'})
                    </div>
                    <div>
                      <strong>81수리 4격:</strong> 원격 {item.suri.won.num}({item.suri.won.grade}) ·
                      형격 {item.suri.hyung.num}({item.suri.hyung.grade}) · 이격 {item.suri.lee.num}(
                      {item.suri.lee.grade}) · 정격 {item.suri.jung.num}({item.suri.jung.grade})
                    </div>
                    <div>
                      <strong>초성 발음오행:</strong> {item.pronunciationElements.join(' → ')} (
                      {item.phoneticSangsaeng ? '상생/비화 적합' : '상극 구간 포함'})
                    </div>
                    <div className="pt-1 flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.fullNameKr)}
                        className="px-2.5 py-1 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {copiedId === item.id ? '복사됨!' : '한글 이름 복사'}
                      </button>
                      <Link
                        to="/naming/appraisal"
                        className="px-2.5 py-1 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        감정기로 검증하기 →
                      </Link>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
