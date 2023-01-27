/* This IconDropdown requires Tailwind CSS v2.0+ */
import { Fragment } from 'react'
import { Menu, Transition } from '@headlessui/react'
import Link from 'next/link'
// import { ChevronDownIcon } from '@heroicons/react/solid'

function classNames(...classes) {
    return classes.filter(Boolean).join(' ')
}

export default function IconDropdown({
                                           icon,
                                           list = [],
                                           onClick = () => {},
                                           ...props
                                       }) {
    return (
        <Menu as="div" className="relative inline-block text-left">
            <div>
                <Menu.Button
                    className="text-sm uppercase px-2 py-1 rounded shadow  mr-1 my-auto ">
                    <i className={icon}></i>
                </Menu.Button>
            </div>

            <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
            >
                <Menu.Items className="origin-top-right absolute z-40 right-0 mt-0 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                    <div className="py-1">
                        {list.map((item, index) => (
                            <Menu.Item key={index}>
                                {/* {({ active }) => ( */}
                                <Link href='#'>
                                    <a
                                        href="#/"
                                        className={classNames(
                                            false ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                                            'block pl-4 pr-8  py-2 text-sm shadow-sm hover:bg-gray-50'
                                        )}
                                        onClick={() => onClick(item)}
                                    >
                                        {item}
                                    </a>
                                </Link>
                                {/* )} */}
                            </Menu.Item>
                        ))}
                    </div>
                </Menu.Items>
            </Transition>
        </Menu>
    )
}
