/**
 * ข้อมูลของหน้า personal page (หน้าเดียว) แยกสองภาษา
 * - ช่องทางติดต่อที่ url เป็นค่าว่าง จะไม่แสดงในหน้า (เช่น LINE, Fastwork รอใส่ลิงก์จริง)
 * - notes ว่างไว้ section "บันทึก" และลิงก์ในเมนูจะไม่แสดง ใส่รายการ { title, summary, url } เมื่อมีบันทึกจริง
 */
export const personalContent = {
    th: {
        site_title: 'Cheeptan Yenlad · IT Infrastructure & Support',
        meta_description: 'เจ้าหน้าที่ IT ดูแล Server บน VMware, Fortinet Firewall, Active Directory และ Backup ให้ผู้ใช้ราว 200 คน',

        ui: {
            nav_about: 'เกี่ยวกับ',
            nav_works: 'ผลงาน',
            nav_notes: 'บันทึก',
            nav_contact: 'ติดต่อ',
            nav_blog: 'บล็อก',
            theme_label: 'สลับโหมดสว่าง/มืด',
            lang_label: 'เลือกภาษา',
            chat: 'ทักแชท',
            view_works: 'ดูผลงาน',
            about_eyebrow: 'เกี่ยวกับและสิ่งที่โฟกัส',
            experience_title: 'ประสบการณ์และการศึกษา',
            focus_title: 'เรื่องที่โฟกัส',
            works_eyebrow: 'ผลงานเด่น',
            works_title: 'ปัญหาและวิธีแก้ไข',
            works_intro: 'งานที่ตั้งค่าและดูแลเองที่ บจก. บี.ซี.เอฟ. แกรนด์วู้ด',
            label_problem: 'ปัญหา',
            label_solution: 'วิธีแก้ไข',
            label_result: 'ผลลัพธ์',
            notes_eyebrow: 'บันทึก',
            notes_title: 'Notes & Log',
            notes_intro: 'ความรู้และประสบการณ์จากการทำงานจริง',
            read_more: 'อ่านต่อ',
            contact_eyebrow: 'ติดต่อ',
            contact_title: 'ช่องทางติดต่อ',
            footer_role: 'IT Infrastructure & Support',
            rights: 'สงวนลิขสิทธิ์',
        },

        hero: {
            name: 'Cheeptan Yenlad',
            name_th: 'ชีพธนา เย็นลับ',
            role: 'IT Infrastructure & Systems',
            bio: 'ดูแลระบบ IT และเครือข่ายให้ผู้ใช้ราว 200 คน ตั้งค่า Server, Firewall และ Backup เอง และซัพพอร์ตผู้ใช้ทั้งฮาร์ดแวร์และซอฟต์แวร์',
            status: 'เปิดรับงานฟรีแลนซ์',
            location: 'ตลิ่งชัน กรุงเทพฯ',
            photo_alt: 'รูปของ Cheeptan Yenlad',
        },

        about: {
            experience: [
                {
                    title: 'เจ้าหน้าที่ IT',
                    org: 'บจก. บี.ซี.เอฟ. แกรนด์วู้ด',
                    period: 'พฤษภาคม 2568 — ปัจจุบัน',
                },
                {
                    title: 'ปริญญาตรี สาขาเทคโนโลยีสารสนเทศ',
                    org: 'มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก วิทยาเขตจักรพงษภูวนารถ',
                    period: '2564 — 2568',
                },
            ],
            focus: [
                { title: 'Virtualization & Systems', text: 'VMware vSphere / ESXi, Active Directory และ Group Policy' },
                { title: 'Network & Security', text: 'Fortinet Firewall, VLAN Segmentation และ Access Point' },
                { title: 'Backup & Recovery', text: 'ระบบ Backup, NAS และการทดสอบการกู้คืนข้อมูล' },
            ],
        },

        works: [
            {
                title: 'Server บน VMware และซัพพอร์ตผู้ใช้ราว 200 คน',
                tags: ['VMware', 'User Support'],
                problem: 'ผู้ใช้ราว 200 คนใช้ระบบไอทีทุกวัน ถ้า Server ล่มหรือเครื่องเสีย งานของคนที่ใช้ระบบนั้นก็หยุดตาม',
                solution: 'สร้าง VM และดูแล Host บน VMware เอง และรับเรื่องซัพพอร์ตผู้ใช้ทั้งฮาร์ดแวร์และซอฟต์แวร์',
                result: 'คนที่ตั้งค่า Server เป็นคนเดียวกับที่รับเรื่องจากผู้ใช้ จึงรู้ว่าปัญหาแต่ละเรื่องมาจากระบบส่วนไหน',
            },
            {
                title: 'แบ่ง VLAN และเขียน Policy บน Fortinet',
                tags: ['Fortinet', 'VLAN'],
                problem: 'ต้องกันการเข้าถึงที่ไม่ได้รับอนุญาต และแบ่ง Bandwidth ให้แต่ละส่วนใช้งานได้ไม่ติดขัด',
                solution: 'แบ่ง VLAN และเขียน Policy บน Fortinet Firewall เอง พร้อมตั้งค่า Switch และ Access Point',
                result: 'แต่ละ VLAN เข้าถึงได้เฉพาะระบบที่ Policy อนุญาต และ Bandwidth ถูกแบ่งตามที่ตั้งไว้',
            },
            {
                title: 'กำหนดสิทธิ์ผู้ใช้ด้วย GPO และ Active Directory',
                tags: ['Active Directory', 'GPO'],
                problem: 'สิทธิ์ของพนักงานต้องตรงกับนโยบายบริษัท และเครื่อง Client ต้องตั้งค่าความปลอดภัยให้เหมือนกันทุกเครื่อง',
                solution: 'ออกแบบและเขียน Group Policy (GPO) บน Active Directory เอง',
                result: 'สิทธิ์ของพนักงานตรงกับนโยบาย และเครื่อง Client ได้การตั้งค่าความปลอดภัยชุดเดียวกันจาก GPO',
            },
            {
                title: 'Backup และ NAS ที่ทดสอบ Restore แล้ว',
                tags: ['Backup', 'NAS'],
                problem: 'ข้อมูลสำคัญต้องไม่หาย และต้องกู้คืนได้เมื่อเกิดเหตุ',
                solution: 'ดูแลระบบ Backup และ NAS ตรวจความถูกต้องของข้อมูลสม่ำเสมอ และทดสอบ Restore จริง',
                result: 'รู้แน่ว่า Backup ที่มีอยู่กู้คืนได้ เพราะเคยลอง Restore แล้ว',
            },
        ],

        notes: [],

        channels: [
            { key: 'line', label: 'LINE', value: '', url: '' },
            { key: 'github', label: 'GitHub', value: 'github.com/cheeptana', url: 'https://github.com/cheeptana' },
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
        meta_description: 'IT officer running VMware servers, Fortinet firewalls, Active Directory and backups for about 200 users.',

        ui: {
            nav_about: 'About',
            nav_works: 'Work',
            nav_notes: 'Notes',
            nav_contact: 'Contact',
            nav_blog: 'Blog',
            theme_label: 'Toggle light/dark theme',
            lang_label: 'Choose language',
            chat: 'Chat with me',
            view_works: 'See my work',
            about_eyebrow: 'About & Focus',
            experience_title: 'Experience & Education',
            focus_title: 'What I focus on',
            works_eyebrow: 'Selected work',
            works_title: 'Problems & how I solved them',
            works_intro: 'Systems I set up and run myself at B.C.F. Grandwood.',
            label_problem: 'Problem',
            label_solution: 'Solution',
            label_result: 'Result',
            notes_eyebrow: 'Notes',
            notes_title: 'Notes & Log',
            notes_intro: 'Things I have learned from real work.',
            read_more: 'Read more',
            contact_eyebrow: 'Contact',
            contact_title: 'Get in touch',
            footer_role: 'IT Infrastructure & Support',
            rights: 'All rights reserved.',
        },

        hero: {
            name: 'Cheeptan Yenlad',
            name_th: null,
            role: 'IT Infrastructure & Systems',
            bio: 'I run IT systems and the network for about 200 users. I set up the servers, firewall and backups myself, and handle hardware and software support.',
            status: 'Open for freelance work',
            location: 'Taling Chan, Bangkok, Thailand',
            photo_alt: 'Photo of Cheeptan Yenlad',
        },

        about: {
            experience: [
                {
                    title: 'IT Officer',
                    org: 'B.C.F. Grandwood Co., Ltd.',
                    period: 'May 2025 — Present',
                },
                {
                    title: "Bachelor's Degree in Information Technology",
                    org: 'Rajamangala University of Technology Tawan-ok, Chakrabongsebhuwanart Campus',
                    period: '2021 — 2025',
                },
            ],
            focus: [
                { title: 'Virtualization & Systems', text: 'VMware vSphere / ESXi, Active Directory and Group Policy' },
                { title: 'Network & Security', text: 'Fortinet Firewall, VLAN segmentation and access points' },
                { title: 'Backup & Recovery', text: 'Backup systems, NAS, and recovery testing' },
            ],
        },

        works: [
            {
                title: 'VMware servers and support for about 200 users',
                tags: ['VMware', 'User Support'],
                problem: 'About 200 people use IT systems every day. When a server goes down or a machine breaks, their work stops with it.',
                solution: 'I build the VMs and manage the VMware hosts myself, and handle user support for hardware and software.',
                result: 'The person who set up the servers is the one taking the support calls, so I know which part of the system each problem comes from.',
            },
            {
                title: 'VLANs and firewall policy on Fortinet',
                tags: ['Fortinet', 'VLAN'],
                problem: 'Unauthorized access had to be blocked, and bandwidth split so each part of the network runs without congestion.',
                solution: 'I split the network into VLANs and wrote the Fortinet firewall policies myself, then configured the switches and access points.',
                result: 'Each VLAN reaches only the systems its policy allows, and bandwidth is shared the way I set it.',
            },
            {
                title: 'User permissions with GPO and Active Directory',
                tags: ['Active Directory', 'GPO'],
                problem: 'Employee permissions had to match company policy, and every client machine needed the same security settings.',
                solution: 'I designed and wrote the Group Policy Objects (GPOs) in Active Directory myself.',
                result: 'Permissions match company policy, and every client gets the same security settings from GPO.',
            },
            {
                title: 'Backup and NAS with tested restores',
                tags: ['Backup', 'NAS'],
                problem: 'Important data must not be lost, and it has to be recoverable when something goes wrong.',
                solution: 'I run the backup system and NAS, check data integrity regularly, and test real restores.',
                result: 'I know the backups can be restored because I have restored from them.',
            },
        ],

        notes: [],

        channels: [
            { key: 'line', label: 'LINE', value: '', url: '' },
            { key: 'github', label: 'GitHub', value: 'github.com/cheeptana', url: 'https://github.com/cheeptana' },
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
