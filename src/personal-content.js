/**
 * ข้อมูลของหน้า personal page (หน้าเดียว) แยกสองภาษา
 * แหล่งข้อเท็จจริง: docs/superpowers/specs/2026-12-08-interview-notes.md (อย่าเพิ่มข้อเท็จจริงที่ไม่มีในนั้น)
 * - ช่องทางติดต่อที่ url เป็นค่าว่าง จะไม่แสดงในหน้า (เช่น LINE, Fastwork รอใส่ลิงก์จริง)
 * - notes ว่างไว้ section "บันทึก" และลิงก์ในเมนูจะไม่แสดง
 * - ห้ามพูดถึงแผนห้องประชุมและ ERP ของบริษัท
 * - repo ITAM ยังเป็น private: แสดงชื่ออย่างเดียว ไม่ใส่ลิงก์
 */
export const personalContent = {
    th: {
        site_title: 'Cheeptan Yenlad · IT Infrastructure & Support',
        meta_description: 'ทำงานเป็น IT ดูแล server เครื่องคอม และเครื่องพิมพ์ ชอบงาน support เพราะเป็นปัญหาที่คุมไม่ได้',

        ui: {
            nav_how: 'วิธีคิด',
            nav_notes: 'บันทึก',
            nav_care: 'งาน',
            nav_contact: 'ติดต่อ',
            nav_label: 'เมนูหลัก',
            theme_label: 'สลับโหมดสว่าง/มืด',
            lang_label: 'เลือกภาษา',
            chat_line: 'ทักแชท LINE',
            chat_email: 'ส่งอีเมล',
            contact_link: 'ติดต่อ',
            how_eyebrow: 'วิธีคิด',
            how_title: 'เวลาเจอปัญหาใหม่',
            how_intro: 'ดูแลทั้งแบบ remote และไปหน้าเครื่อง ปัญหาที่เจอบ่อยคือเครื่องค้าง และ Printer Spooler (ตัวจัดคิวงานพิมพ์ของ Windows) ไม่ทำงาน',
            notes_eyebrow: 'บันทึก',
            notes_title: 'เรื่องจากหน้างาน',
            read_more: 'อ่านต่อ',
            care_eyebrow: 'งานประจำวัน',
            care_title: 'หนึ่งวันทำอะไรบ้าง',
            care_intro: 'งานของผมคือทำให้งานฝั่ง IT ลื่นที่สุด ทีม IT 4 คนดูแลผู้ใช้ราว 200 คนที่ บจก. บี.ซี.เอฟ. แกรนด์วู้ด',
            care_systems: 'ระบบที่ตั้งค่าเอง: สร้าง VM และดูแล host บน VMware, แบ่ง VLAN และเขียน policy บน Fortinet, ออกแบบ GPO บน Active Directory และทดสอบ restore ข้อมูลจาก backup จริง',
            made_eyebrow: 'ปัญหาที่เจอแล้วลองแก้',
            made_title: 'ระบบที่เขียนขึ้นเอง',
            about_eyebrow: 'เกี่ยวกับ',
            experience_title: 'ประสบการณ์และการศึกษา',
            personal_title: 'เรื่องส่วนตัว',
            contact_eyebrow: 'ติดต่อ',
            contact_title: 'ทักมาได้',
            contact_invite: 'ถามเรื่องคอม เครื่องพิมพ์ หรืออยากคุยเรื่อง IT ทั่วไปก็ทักมาได้ครับ',
            side_title: 'รับงานเสริมด้วย',
            footer_role: 'IT Infrastructure & Support',
            rights: 'สงวนลิขสิทธิ์',
        },

        hero: {
            name: 'Cheeptan Yenlad',
            name_th: 'ชีพธนา เย็นลับ',
            typed: 'IT · Support',
            hello: ['สวัสดีครับ ผม ', 'ชีพธนา'],
            // [ก่อนคำไฮไลต์, คำไฮไลต์, หลังคำไฮไลต์] ต่อกันแล้วต้องเป็นประโยคเปิดของเจ้าของตรงตัว
            intro: ['ทำงานเป็น IT ดูแล ', 'server', ' เครื่องคอม และเครื่องพิมพ์'],
            stats: [
                { value: '~200', label: 'ผู้ใช้ที่ดูแล' },
                { value: '4', label: 'คนในทีม IT' },
                { value: '2568', label: 'เริ่มงานที่นี่' },
            ],
            why: 'ผมชอบงาน support มากกว่าเขียนโปรแกรม เขียนโปรแกรมคือการกันข้อผิดพลาดที่คุมได้ ส่วนงาน support ต้องรับมือกับข้อผิดพลาดที่คุมไม่ได้ ซึ่งท้าทายกว่า',
            location: 'ตลิ่งชัน กรุงเทพฯ',
            photo_alt: 'รูปของ Cheeptan Yenlad',
        },

        how: [
            { title: 'กำหนดขอบเขตก่อน', text: 'เริ่มจากจุดที่มีปัญหา ไล่ดูว่าเกิดจากส่วนไหนได้บ้าง แล้วบีบให้แคบลงเรื่อยๆ' },
            { title: 'แก้ให้ใช้งานได้', text: 'ทำให้เครื่องหรือระบบกลับมาใช้งานได้' },
            { title: 'หาสาเหตุและกันไม่ให้เกิดซ้ำ', text: 'ตรวจว่าต้นเหตุจริงคืออะไร แล้วหาทางป้องกันไม่ให้อาการเดิมกลับมา' },
        ],

        notes: [
            {
                title: 'Windows 11 เครื่องใหม่ แต่ผู้ใช้แจ้งว่าช้า',
                summary:
                    'ตรวจ RAM, CPU และ Disk ก่อน ทุกอย่างปกติ เครือข่ายก็ปกติ พอเข้าไปดูที่ Windows ถึงเจอว่าอัปเดตใหญ่รุ่น 25H2 ค้างอยู่ ทำให้ CPU ทำงานหนักเป็นช่วงๆ และเน็ตไม่เสถียร แก้โดยอัปเดตให้เสร็จ รีสตาร์ต แล้วล้าง temp กับ cache จากนั้นตั้งเวลาอัปเดตให้ชัดเจน อาการเดิมจะได้ไม่กลับมา',
                url: '',
            },
        ],

        care: [
            { title: 'ตอนเข้างาน', text: 'ดูว่าเครื่องสแกนนิ้วใช้งานได้ปกติ ระหว่างเดินเข้าออฟฟิศก็สังเกตกล้องไปด้วยว่ามีอะไรแปลกไหม' },
            { title: 'เริ่มงาน', text: 'ลงบันทึกกล้อง ทั้ง CCTV ในอาคารและกล้องติดรถ (MDVR) ตรวจแผนงานรายไตรมาส และดูหน้า monitor ของ server' },
            { title: 'ระหว่างวัน', text: 'รับเรื่องที่ผู้ใช้แจ้งเข้ามา และดูแล stock อุปกรณ์กับหมึกพิมพ์' },
            { title: 'ตามรอบ', text: 'ทำ PM (บำรุงรักษาเชิงป้องกัน) ตามรอบที่วางไว้' },
        ],

        made: [
            {
                title: 'CMMS: ระบบแจ้งซ่อมบำรุง',
                label: 'ใช้ภายในองค์กร',
                text: 'เดิมการแจ้งซ่อมใช้กระดาษ ต้องเขียนเอกสารทุกครั้งและทำสรุปรายเดือนเอง บางงานตกหล่น ประวัติเครื่องจักรบางเครื่องก็หาไม่เจอ ตอนนี้กำลังเขียนระบบนี้ด้วย PHP ให้แจ้งซ่อมและเก็บประวัติไว้ที่เดียว',
            },
            {
                title: 'ITAM: ระบบจัดการทรัพย์สิน IT',
                label: 'กำลังปรับปรุง · CheeptanaIT/it-asset-management',
                text: 'โปรแกรมฟรีมีตัวเลือกน้อย ตัวที่เป็น open source บางตัวก็ไม่รองรับระบบเก่า และติดตั้งยาก ผมเลยเขียนขึ้นเองด้วย PHP เป็น open project',
            },
        ],

        about: {
            experience: [
                {
                    title: 'เจ้าหน้าที่ IT',
                    org: 'บจก. บี.ซี.เอฟ. แกรนด์วู้ด',
                    period: 'พฤษภาคม 2568 – ปัจจุบัน',
                },
                {
                    title: 'ปริญญาตรี สาขาเทคโนโลยีสารสนเทศ',
                    org: 'มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก วิทยาเขตจักรพงษภูวนารถ',
                    period: '2564 – 2568',
                },
            ],
            personal: [
                'เริ่มจากชอบเขียนโปรแกรม เพราะทุกครั้งที่เขียนก็ได้เข้าใจวิธีทำงานแบบใหม่ หลังๆ ถึงรู้ว่าที่ชอบจริงคือได้เข้าใจ tech ใหม่ๆ แล้วเอาความรู้นั้นมาทำให้งานง่ายขึ้น จะบอกว่าเพราะขี้เกียจก็ไม่ผิด',
                'เวลาว่างชอบดึงโปรเจกต์ที่น่าสนใจมาลองใช้ ช่วงนี้กำลังลอง skill ของ Claude Code',
            ],
        },

        side: {
            items: ['แก้ปัญหาเครื่องและระบบแบบรีโมท', 'ออกแบบ template เอกสารและ Excel', 'งานแก้ปัญหาด่วนนอกเวลางาน'],
            terms: 'ขอให้ไม่กระทบเวลางานประจำ ใช้เวลาไม่นาน และตกลงขอบเขตกับระยะเวลาให้ชัดก่อนเริ่ม',
        },

        channels: [
            { key: 'line', label: 'LINE', value: '', url: '' },
            { key: 'github', label: 'GitHub', value: 'github.com/CheeptanaIT', url: 'https://github.com/CheeptanaIT' },
            {
                key: 'linkedin',
                label: 'LinkedIn',
                value: 'cheeptana-yenlad',
                url: 'https://www.linkedin.com/in/cheeptana-yenlad-53944931b',
            },
            { key: 'email', label: 'Email', value: 'Cheeptana.boy@gmail.com', url: 'mailto:Cheeptana.boy@gmail.com' },
            { key: 'fastwork', label: 'Fastwork', value: '', url: '' },
        ],
    },

    en: {
        site_title: 'Cheeptan Yenlad · IT Infrastructure & Support',
        meta_description: 'I work in IT, looking after servers, computers and printers. I like support work because the problems are the ones nobody can plan for.',

        ui: {
            nav_how: 'How I work',
            nav_notes: 'Notes',
            nav_care: 'My day',
            nav_contact: 'Contact',
            nav_label: 'Main menu',
            theme_label: 'Toggle light/dark theme',
            lang_label: 'Choose language',
            chat_line: 'Chat on LINE',
            chat_email: 'Email me',
            contact_link: 'Contact',
            how_eyebrow: 'How I work',
            how_title: 'When a new problem comes in',
            how_intro: 'I work both remotely and at the desk. The most common problems are frozen machines and a stopped Print Spooler (the Windows service that queues print jobs).',
            notes_eyebrow: 'Notes',
            notes_title: 'Stories from the job',
            read_more: 'Read more',
            care_eyebrow: 'My day',
            care_title: 'What a working day looks like',
            care_intro: 'My job is to keep IT running as smoothly as possible. Our IT team of four looks after about 200 users at B.C.F. Grandwood.',
            care_systems: 'Systems I set up myself: VMs and hosts on VMware, VLANs and policies on Fortinet, Group Policy on Active Directory, and backups that I have restored from.',
            made_eyebrow: 'Problems I tried to fix',
            made_title: 'Systems I am building',
            about_eyebrow: 'About',
            experience_title: 'Experience & Education',
            personal_title: 'A bit about me',
            contact_eyebrow: 'Contact',
            contact_title: 'Say hello',
            contact_invite: 'Questions about computers or printers, or just want to talk IT? Send me a message.',
            side_title: 'I also take small side jobs',
            footer_role: 'IT Infrastructure & Support',
            rights: 'All rights reserved.',
        },

        hero: {
            name: 'Cheeptan Yenlad',
            name_th: null,
            typed: 'IT · Support',
            hello: ["Hi, I'm ", 'Cheeptan'],
            intro: ['I work in IT, looking after ', 'servers', ', computers and printers.'],
            stats: [
                { value: '~200', label: 'users I look after' },
                { value: '4', label: 'people in the IT team' },
                { value: '2025', label: 'joined the company' },
            ],
            why: 'I like support more than programming. Programming is about preventing the errors you can control. Support means dealing with the ones you cannot, and that is the challenge I enjoy.',
            location: 'Taling Chan, Bangkok, Thailand',
            photo_alt: 'Photo of Cheeptan Yenlad',
        },

        how: [
            { title: 'Set the scope first', text: 'Start where the problem shows up, list what could cause it, and keep narrowing it down.' },
            { title: 'Get it working', text: 'Bring the machine or system back to a usable state.' },
            { title: 'Find the cause and stop it coming back', text: 'Check what really caused it, then put something in place so the same problem does not return.' },
        ],

        notes: [
            {
                title: 'A new Windows 11 PC that users said was slow',
                summary:
                    'RAM, CPU and disk all checked out, and so did the network. Looking at Windows itself, I found the 25H2 feature update stuck halfway, which pushed the CPU hard at intervals and made the connection unstable. I let the update finish, restarted, cleared temp files and caches, then set a clear update schedule so it would not happen again.',
                url: '',
            },
        ],

        care: [
            { title: 'Arriving', text: 'Check that the fingerprint scanner works, and keep an eye on the cameras on the way into the office.' },
            { title: 'Starting work', text: 'Log the camera footage from the building CCTV and the vehicle cameras (MDVR), check the quarterly plan, and look over the server monitoring.' },
            { title: 'During the day', text: 'Handle requests from users, and keep track of spare equipment and printer ink.' },
            { title: 'On schedule', text: 'Preventive maintenance (PM) on its planned rounds.' },
        ],

        made: [
            {
                title: 'CMMS: maintenance requests',
                label: 'Internal use',
                text: 'Maintenance requests used to be on paper. Every request meant a form, the monthly summary was done by hand, some jobs fell through the cracks, and the history of some machines could not be found. I am writing this system in PHP so requests and history live in one place.',
            },
            {
                title: 'ITAM: IT asset management',
                label: 'Being reworked · CheeptanaIT/it-asset-management',
                text: 'Free tools offered few choices, some open source ones did not support older systems, and they were hard to install. So I wrote my own in PHP as an open project.',
            },
        ],

        about: {
            experience: [
                {
                    title: 'IT Officer',
                    org: 'B.C.F. Grandwood Co., Ltd.',
                    period: 'May 2025 – Present',
                },
                {
                    title: "Bachelor's Degree in Information Technology",
                    org: 'Rajamangala University of Technology Tawan-ok, Chakrabongsebhuwanart Campus',
                    period: '2021 – 2025',
                },
            ],
            personal: [
                'I started out loving programming, because every program taught me a new way of working. Later I realised what I really like is understanding new tech and using it to make work easier. You could call it laziness, and you would not be wrong.',
                'In my free time I pull in interesting projects to try out. Lately that means Claude Code skills.',
            ],
        },

        side: {
            items: ['Remote fixes for computers and systems', 'Document and Excel templates', 'Urgent fixes outside office hours'],
            terms: 'As long as it does not clash with my day job, is quick to do, and has a clear scope and timeline agreed up front.',
        },

        channels: [
            { key: 'line', label: 'LINE', value: '', url: '' },
            { key: 'github', label: 'GitHub', value: 'github.com/CheeptanaIT', url: 'https://github.com/CheeptanaIT' },
            {
                key: 'linkedin',
                label: 'LinkedIn',
                value: 'cheeptana-yenlad',
                url: 'https://www.linkedin.com/in/cheeptana-yenlad-53944931b',
            },
            { key: 'email', label: 'Email', value: 'Cheeptana.boy@gmail.com', url: 'mailto:Cheeptana.boy@gmail.com' },
            { key: 'fastwork', label: 'Fastwork', value: '', url: '' },
        ],
    },
};
