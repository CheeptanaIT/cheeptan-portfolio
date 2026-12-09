/**
 * ข้อมูลของหน้า personal page (หน้าเดียว) แยกสองภาษา
 * แหล่งข้อเท็จจริง: docs/superpowers/specs/2026-12-08-interview-notes.md และส่วน "ข้อเท็จจริงใหม่"
 *   ใน 2026-12-09-who-i-am-first-design.md (อย่าเพิ่มข้อเท็จจริงที่ไม่มีในสองไฟล์นี้)
 * - ช่องทางติดต่อที่ url เป็นค่าว่าง จะไม่แสดงในหน้า (เช่น LINE, Fastwork รอใส่ลิงก์จริง)
 * - notes ว่างไว้ section "บันทึก" จะไม่แสดง
 * - ห้ามพูดถึงแผนห้องประชุมและ ERP ของบริษัท
 * - repo ITAM ยังเป็น private: แสดงชื่ออย่างเดียว ไม่ใส่ลิงก์
 */
export const personalContent = {
    th: {
        site_title: 'Cheeptana Yenlad · IT Infrastructure & Support',
        meta_description: 'ชีพธนา ชอบแก้ปัญหาเทคนิคมาตั้งแต่ ปวช. ตอนนี้ทำงานเป็น IT ดูแล server เครื่องคอม และเครื่องพิมพ์',

        ui: {
            nav_me: 'เกี่ยวกับ',
            nav_how: 'วิธีคิด',
            nav_work: 'ทักษะ',
            nav_contact: 'ติดต่อ',
            nav_label: 'เมนูหลัก',
            theme_label: 'สลับโหมดสว่าง/มืด',
            lang_label: 'เลือกภาษา',
            chat_line: 'ทักแชท LINE',
            chat_form: 'ส่งข้อความ',
            contact_link: 'ติดต่อ',
            me_eyebrow: 'เกี่ยวกับผม',
            me_title: 'ชอบตอนที่หาสาเหตุเจอ',
            likes_label: 'ตัวผมแบบสั้นๆ',
            how_eyebrow: 'วิธีคิด',
            how_title: 'เวลาเจอปัญหาใหม่',
            how_intro: 'ดูแลทั้งแบบ remote และไปหน้าเครื่อง ปัญหาที่เจอบ่อยคือเครื่องค้าง และ Printer Spooler (ตัวจัดคิวงานพิมพ์ของ Windows) ไม่ทำงาน',
            notes_eyebrow: 'บันทึก',
            notes_title: 'เรื่องจากหน้างาน',
            read_more: 'อ่านต่อ',
            work_eyebrow: 'ทักษะและประสบการณ์',
            work_title: 'ทำอะไรได้บ้าง',
            made_title: 'สิ่งที่ลงมือสร้างเอง',
            about_eyebrow: 'เส้นทาง',
            about_title: 'การศึกษาและงาน',
            contact_eyebrow: 'ติดต่อ',
            contact_title: 'ทักมาได้',
            contact_invite: 'ถามเรื่องคอม เครื่องพิมพ์ หรืออยากคุยเรื่อง IT ทั่วไปก็ทักมาได้ครับ',
            contact_elsewhere: 'หรือหาผมได้ที่',
            form_name: 'ชื่อ',
            form_email: 'อีเมลของคุณ',
            form_message: 'ข้อความ',
            form_send: 'ส่งข้อความ',
            form_sending: 'กำลังส่ง…',
            form_note: 'ข้อความจะส่งเข้าอีเมลของผมโดยตรง และผมจะตอบกลับทางอีเมลที่คุณกรอกไว้',
            form_failed: 'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง หรือส่งอีเมลมาที่ Cheeptana.boy@gmail.com',
            open_badge: 'เปิดรับงานเสริม',
            footer_role: 'IT Infrastructure & Support',
            rights: 'สงวนลิขสิทธิ์',
        },

        hero: {
            name: 'Cheeptana Yenlad',
            name_th: 'ชีพธนา เย็นลับ',
            typed: 'IT · Support',
            hello: ['สวัสดีครับ ผม ', 'ชีพธนา'],
            // [ก่อนคำไฮไลต์, คำไฮไลต์, หลังคำไฮไลต์] ประโยคแรกเล่าว่าเป็นใคร (ไม่ใช่ตำแหน่งงาน)
            intro: ['', 'การแก้ปัญหาทางเทคนิค', ' ตรวจหาต้นตอพร้อมวางแผนแนวทางป้องกัน'],
            now: 'ดูแล server คอมพิวเตอร์ เครื่องพิมพ์ และเครือข่าย ทั้งแบบ remote และหน้าเครื่อง ถนัดไล่หาต้นตอของปัญหาที่ซับซ้อนและหาสาเหตุยาก และลงมือเขียนระบบแจ้งซ่อมกับระบบจัดการทรัพย์สิน IT ด้วย PHP เอง ตอนนี้กำลังเขียนระบบแจ้งซ่อมมาแทนการแจ้งซ่อมบนกระดาษ',
            why: '',
            // ข้อเท็จจริงสั้นๆ ที่ไม่เชื่อมกับองค์กร (แสดงเป็นแถวเดียวใต้ hero)
            facts: ['2 โปรเจกต์ที่เขียนเอง', 'ทักษะ 6 ด้าน', 'ป.ตรี IT 2564–2568'],
            location: 'ตลิ่งชัน กรุงเทพฯ',
            photo_alt: 'รูปของ Cheeptana Yenlad',
        },

        me: {
            story: [
                'ผมเลือกเรียนสาย IT ตั้งแต่ ปวช. เพราะรู้สึกว่ามันง่าย และสนุกที่ได้แก้ปัญหาเทคนิค ไม่ว่าจะเป็น code วงจร หรือ hardware จนถึงตอนนี้ ช่วงที่ชอบที่สุดของการแก้ปัญหาก็ยังเป็นตอนที่หาสาเหตุเจอ',
                'ผมชอบงาน support มากกว่าเขียนโปรแกรม เขียนโปรแกรมคือการกันข้อผิดพลาดที่คุมได้ ส่วนงาน support ต้องรับมือกับข้อผิดพลาดที่คุมไม่ได้ ซึ่งท้าทายกว่า อีกอย่างที่ชอบคือได้เข้าใจ tech ใหม่ๆ แล้วเอามาทำให้งานง่ายขึ้น จะบอกว่าเพราะขี้เกียจก็ไม่ผิด',
                'นอกเวลางานผมเป็นคนติดบ้าน เพื่อนชอบบอกว่าไม่ยอมออกไปไหน วันหยุดส่วนใหญ่ก็นอนเล่นเกม ฟังเพลงไปเรื่อยๆ ถ้ามีเวลาว่างยาวๆ จะเอาไปลองโปรเจกต์ใหม่ๆ ที่สนใจ แล้วก็พักผ่อน ช่วงนี้กำลังลอง skill ของ Claude Code',
            ],
            likes: ['ติดบ้าน', 'เล่นเกม', 'ฟังเพลง', 'ลองโปรเจกต์ใหม่'],
        },

        // ย่อหน้าเล่าขั้นตอน: lead คือคำนำสั้นๆ ที่เน้นสี ส่วน text คือเนื้อความ
        how: {
            paragraphs: [
                {
                    lead: 'ผมเริ่มจากกำหนดขอบเขตก่อน',
                    text: 'เริ่มจากจุดที่มีปัญหา ไล่ดูว่าเกิดจากส่วนไหนได้บ้าง แล้วบีบให้แคบลงเรื่อยๆ เมื่อรู้แล้วว่าอยู่ตรงไหน ก็ทำให้เครื่องหรือระบบกลับมาใช้งานได้',
                },
                {
                    lead: 'จากนั้นจึงหาสาเหตุ',
                    text: 'ตรวจว่าต้นเหตุจริงคืออะไร แล้วหาทางป้องกันไม่ให้อาการเดิมกลับมา',
                },
            ],
        },

        notes: [
            {
                title: 'Windows 11 เครื่องใหม่ แต่ผู้ใช้แจ้งว่าช้า',
                summary:
                    'ตรวจ RAM, CPU และ Disk ก่อน ทุกอย่างปกติ เครือข่ายก็ปกติ พอเข้าไปดูที่ Windows ถึงเจอว่าอัปเดตใหญ่รุ่น 25H2 ค้างอยู่ ทำให้ CPU ทำงานหนักเป็นช่วงๆ และเน็ตไม่เสถียร แก้โดยอัปเดตให้เสร็จ รีสตาร์ต แล้วล้าง temp กับ cache จากนั้นตั้งเวลาอัปเดตให้ชัดเจน อาการเดิมจะได้ไม่กลับมา',
                url: '',
            },
        ],

        work: {
            intro: 'ดูแลได้ทั้งแบบ remote และงานหน้าเครื่อง ตั้งแต่ปัญหาของผู้ใช้รายคนไปจนถึงระบบที่ใช้ร่วมกัน',
            // แต่ละย่อหน้าขึ้นต้นด้วยคีย์เวิร์ด (lead) ให้กวาดสายตาเจอเร็ว
            paragraphs: [
                { lead: 'ซ่อมเครื่องและเครื่องพิมพ์', text: 'แก้ปัญหาเครื่องค้างและงานพิมพ์ที่ไม่ออก ทั้งแบบ remote และหน้าเครื่อง' },
                { lead: 'Server และ virtualization', text: 'สร้างและดูแลเครื่องเสมือนกับ host และตรวจให้ server ทำงานต่อเนื่อง' },
                { lead: 'เครือข่ายและ firewall', text: 'แบ่ง VLAN และเขียน policy ของ firewall' },
                { lead: 'ตั้งค่าเครื่องจากส่วนกลาง', text: 'ออกแบบนโยบายตั้งค่าเครื่องคอมผ่านระบบ directory' },
                { lead: 'Backup และการกู้คืน', text: 'ทดสอบการ restore จาก backup จริง เพื่อให้มั่นใจว่าข้อมูลกู้กลับมาได้' },
                { lead: 'เอกสารและ Excel', text: 'ออกแบบ template เอกสารและไฟล์ Excel ให้ใช้งานง่าย' },
            ],
        },

        made: [
            {
                title: 'CMMS: ระบบแจ้งซ่อมบำรุง',
                label: 'ใช้งานจริง',
                text: 'เดิมการแจ้งซ่อมใช้กระดาษ ต้องเขียนเอกสารทุกครั้งและทำสรุปรายเดือนเอง บางงานตกหล่น ประวัติเครื่องจักรบางเครื่องก็หาไม่เจอ ตอนนี้กำลังเขียนระบบนี้ด้วย PHP ให้แจ้งซ่อมและเก็บประวัติไว้ที่เดียว',
            },
            {
                title: 'ITAM: ระบบจัดการทรัพย์สิน IT',
                label: 'กำลังปรับปรุง · CheeptanaIT/it-asset-management',
                text: 'โปรแกรมฟรีมีตัวเลือกน้อย ตัวที่เป็น open source บางตัวก็ไม่รองรับระบบเก่า และติดตั้งยาก ผมเลยเขียนขึ้นเองด้วย PHP เป็น open project',
            },
        ],

        // เรียงจากเก่าไปใหม่; period ว่าง = ไม่แสดงป้ายปี (เจ้าของไม่ได้ให้ปีของ ปวส.)
        journey: [
            {
                title: 'ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.)',
                org: 'วิทยาลัยเทคโนโลยีราชดำเนิน',
                period: '',
            },
            {
                title: 'ปริญญาตรี สาขาเทคโนโลยีสารสนเทศ',
                org: 'มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก วิทยาเขตจักรพงษภูวนารถ',
                period: '2564 – 2568',
            },
            {
                title: 'เจ้าหน้าที่ IT',
                org: '',
                period: 'พฤษภาคม 2568 – ปัจจุบัน',
            },
        ],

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
        site_title: 'Cheeptana Yenlad · IT Infrastructure & Support',
        meta_description: 'I have enjoyed fixing technical problems since vocational school. These days I work in IT, looking after servers, computers and printers.',

        ui: {
            nav_me: 'About',
            nav_how: 'How I work',
            nav_work: 'Skills',
            nav_contact: 'Contact',
            nav_label: 'Main menu',
            theme_label: 'Toggle light/dark theme',
            lang_label: 'Choose language',
            chat_line: 'Chat on LINE',
            chat_form: 'Send a message',
            contact_link: 'Contact',
            me_eyebrow: 'About me',
            me_title: 'I like the moment I find the cause',
            likes_label: 'Me, in short',
            how_eyebrow: 'How I work',
            how_title: 'When a new problem comes in',
            how_intro: 'I work both remotely and at the desk. The most common problems are frozen machines and a stopped Print Spooler (the Windows service that queues print jobs).',
            notes_eyebrow: 'Notes',
            notes_title: 'Stories from the job',
            read_more: 'Read more',
            work_eyebrow: 'Skills and experience',
            work_title: 'What I can do',
            made_title: 'Things I built myself',
            about_eyebrow: 'The path so far',
            about_title: 'Education & work',
            contact_eyebrow: 'Contact',
            contact_title: 'Say hello',
            contact_invite: 'Questions about computers or printers, or just want to talk IT? Send me a message.',
            contact_elsewhere: 'You can also find me on',
            form_name: 'Name',
            form_email: 'Your email',
            form_message: 'Message',
            form_send: 'Send message',
            form_sending: 'Sending…',
            form_note: 'Your message goes straight to my inbox, and I will reply to the email you enter.',
            form_failed: 'Could not send. Please try again, or email me at Cheeptana.boy@gmail.com',
            open_badge: 'Open for side jobs',
            footer_role: 'IT Infrastructure & Support',
            rights: 'All rights reserved.',
        },

        hero: {
            name: 'Cheeptana Yenlad',
            name_th: null,
            typed: 'IT · Support',
            hello: ["Hi, I'm ", 'Cheeptana'],
            intro: ['', 'Technical problem solving', ' by tracing root causes and planning how to prevent them.'],
            now: 'I look after servers, computers, printers and networks, both remotely and at the desk. I am good at tracing the cause of complex problems that are hard to pin down. I have also written PHP systems myself: a repair request system and an IT asset manager, and I am writing the repair request system to replace paper-based requests.',
            why: '',
            facts: ['2 projects I built myself', '6 skill areas', "Bachelor's in IT, 2021–2025"],
            location: 'Taling Chan, Bangkok, Thailand',
            photo_alt: 'Photo of Cheeptana Yenlad',
        },

        me: {
            story: [
                'I chose IT back in vocational school because it felt easy, and I enjoyed fixing technical problems, whether in code, circuits or hardware. My favourite part of fixing something is still the moment I find the cause.',
                'I like support more than programming. Programming is about preventing the errors you can control. Support means dealing with the ones you cannot, and that is harder. I also like understanding new tech and using it to make work easier. You could call it laziness, and you would not be wrong.',
                'Outside work I am a homebody. My friends say I never go anywhere. On days off I mostly lie around playing games and listening to whatever comes on. Given a long stretch of free time, I would try new projects that interest me, and rest. Lately that means Claude Code skills.',
            ],
            likes: ['Homebody', 'Games', 'Music', 'Trying new projects'],
        },

        how: {
            paragraphs: [
                {
                    lead: 'I start by setting the scope.',
                    text: 'I begin where the problem shows up, work out which parts could have caused it, and keep narrowing it down. Once I know where it is, I bring the machine or system back to a usable state.',
                },
                {
                    lead: 'Then I find the cause.',
                    text: 'I check what really caused the problem, and put something in place so the same symptom does not come back.',
                },
            ],
        },

        notes: [
            {
                title: 'A new Windows 11 PC that users said was slow',
                summary:
                    'RAM, CPU and disk all checked out, and so did the network. Looking at Windows itself, I found the 25H2 feature update stuck halfway, which pushed the CPU hard at intervals and made the connection unstable. I let the update finish, restarted, cleared temp files and caches, then set a clear update schedule so it would not happen again.',
                url: '',
            },
        ],

        work: {
            intro: 'I can handle both remote and at-the-desk support, from one person\'s problem to systems that everyone shares.',
            paragraphs: [
                { lead: 'Repairs and printers', text: 'I fix frozen machines and print jobs that will not come out, remotely or at the desk.' },
                { lead: 'Servers and virtualization', text: 'I build and run virtual machines and their hosts, and keep servers running steadily.' },
                { lead: 'Networks and firewalls', text: 'I split networks into VLANs and write firewall policies.' },
                { lead: 'Central PC settings', text: 'I design computer settings policies that are applied from one central directory.' },
                { lead: 'Backup and restore', text: 'I test restores from real backups, so I know the data can come back.' },
                { lead: 'Documents and Excel', text: 'I design document templates and Excel files that are easy to use.' },
            ],
        },

        made: [
            {
                title: 'CMMS: maintenance requests',
                label: 'In use',
                text: 'Maintenance requests used to be on paper. Every request meant a form, the monthly summary was done by hand, some jobs fell through the cracks, and the history of some machines could not be found. I am writing this system in PHP so requests and history live in one place.',
            },
            {
                title: 'ITAM: IT asset management',
                label: 'Being reworked · CheeptanaIT/it-asset-management',
                text: 'Free tools offered few choices, some open source ones did not support older systems, and they were hard to install. So I wrote my own in PHP as an open project.',
            },
        ],

        journey: [
            {
                title: 'Higher Vocational Certificate',
                org: 'Ratchadamnoen Technological College (RCC)',
                period: '',
            },
            {
                title: "Bachelor's Degree in Information Technology",
                org: 'Rajamangala University of Technology Tawan-ok, Chakrabongsebhuwanart Campus',
                period: '2021 – 2025',
            },
            {
                title: 'IT Officer',
                org: '',
                period: 'May 2025 – Present',
            },
        ],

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
