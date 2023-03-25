import Link from 'next/link'
import { useRouter } from 'next/router';

export default function MenuItem({
    name,
    pathname,
    icon,
    ...props
}){
    const router = useRouter();

    return <>
        <li className="items-center">
            <Link href={pathname}>
                <a
                    href={pathname}
                    className={
                        "text-xs uppercase py-3 font-bold block " +
                        (router.pathname === pathname
                        ? "text-lightBlue-500 hover:text-lightBlue-600"
                        : "text-blueGray-700 hover:text-blueGray-500")
                    }
                >
                    {/*{icon}*/}
                    <i
                        className={
                        icon ? 'mr-2 fa fa-' + icon : ' fas fa-table ' + ` mr-2 text-sm ` +
                        (router.pathname === pathname
                            ? "opacity-75"
                            : "text-blueGray-300")
                        }
                    ></i>{" "}
                    {name}
                </a>
            </Link>
        </li>
    </>
}