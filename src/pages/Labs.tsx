import { Link } from 'react-router-dom';

// 실험 중인 기능 리스트 데이터
const labItems = [
    {
        id: 1,
        title: "버튜버 작명 감별기",
        description: "데뷔 예정인 버튜버들에게 적합한 이름을 추천해줍니다.",
        path: "/naming",
        status: "Alpha"
    },
    {
        id: 2,
        title: "버튜버 작명 평가기",
        description: "데뷔&데뷔 예정인 버튜버들의 이름을 명리학으로 평가해줍니다.",
        path: "/naming/appraisal",
        status: "Beta"
    },
    {
        id: 3,
        title: "새로운 테마 엔진",
        description: "런타임에서 동적으로 변하는 테마 시스템을 적용해 봅니다.",
        path: "/",
        status: "In Progress"
    },
];

const Labs = () => {
    return (
        <main className="flex-1 bg-gray-50 dark:bg-gray-950 transition-colors">
            <div className="max-w-5xl mx-auto px-5 py-10">
                <header className="mb-10 text-center">
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">🧪 Experimental Labs</h1>
                    <p className="mt-2.5 text-slate-600 dark:text-slate-400">준비 중이거나 실험 중인 기능들을 미리 체험해 보세요.</p>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {labItems.map((item) => (
                        <Link
                            to={item.path}
                            key={item.id}
                            state={{ fromLab: true }}
                            className="flex flex-col p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-inherit no-underline transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                        >
                            <div className="w-fit text-xs font-bold px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 mb-3">
                                {item.status}
                            </div>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2.5">{item.title}</h2>
                            <p className="text-sm text-slate-600 dark:text-slate-400 flex-grow mb-5">{item.description}</p>
                            <span className="text-blue-600 dark:text-blue-400 font-medium">자세히 보기 →</span>
                        </Link>
                    ))}
                </div>
            </div>
        </main>
    );
};

export default Labs;