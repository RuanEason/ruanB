export default function Navbar() {
    return(
        <div className="sticky top-0 z-50 flex w-full justify-between px-5 py-3 border-b border-gray-200 items-center dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg supports-backdrop-filter:bg-white/60 supports-backdrop-filter:dark:bg-gray-950/60">
            <img
            src="/icon.png"
            alt="Logo-Ruan"
            className="ml-3 h-10 w-auto"
            />
            <div className="">
                欢迎来到我的博客网站
            </div>
        </div>
    )
}