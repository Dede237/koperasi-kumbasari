"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ListIcon, XIcon } from "@phosphor-icons/react"
import LogoutButton from "../Logout"

const NavbarAdmin = ({name}) => {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <header className="bg-primary text-light h-20 flex justify-between items-center p2
        navbar-admin-padding
        font-heading 
        relative
        ">
            <Link href="/" className="flex gap-4 items-center">
                <Image className="max-h-10 w-auto" src="/images/logo.png" alt="..." width={60} height={60} />
                <h2 className=" text-2xl  font-bold">Koperasi Kumbasari</h2>
            </Link>

            <div className="flex gap-5 text-lg xl:text-xl font-medium items-center">
                <p>{name}</p>
                <LogoutButton/>
            </div>
        </header>
    )
}

export default NavbarAdmin