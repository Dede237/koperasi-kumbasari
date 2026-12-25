"use client"

import { ClipboardTextIcon, WhatsappLogoIcon } from "@phosphor-icons/react"

const Kuisioner = () => {
    return (
        <a className="flex gap-1 items-center rounded-2xl bg-accent font-heading
        p-1 px-2 text-sm text-light
        xl:text-lg xl:px-3 xl:right-6 xl:bottom-6
        "
        href="https://forms.gle/g6QHUBkMbRv8ME7S7" 
        target="_blank"
        rel="noopener noreferrer"
        >
            <ClipboardTextIcon size={25}/>
            Isi Kuesioner Usability</a>
    )
}

export default Kuisioner