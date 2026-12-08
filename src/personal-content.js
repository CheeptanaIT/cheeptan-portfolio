/**
 * ข้อมูลของหน้า personal page (หน้าเดียว) แยกสองภาษา
 * - ช่องทางติดต่อที่ url เป็นค่าว่าง จะไม่แสดงในหน้า (เช่น LINE, Fastwork รอใส่ลิงก์จริง)
 * - รายการใน notes ที่ขึ้นต้นด้วย [ตัวอย่าง] คือข้อความแทนที่ต้องแก้ก่อนเผยแพร่
 */
export const personalContent = {
    th: {
        site_title: 'Cheeptan Yenlad — IT Infrastructure & System Specialist',
        meta_description: 'ดูแลระบบ IT Infrastructure, Virtualization และ Network Security ให้ผู้ใช้งานกว่า 200 คน',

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
            works_intro: 'ตัวอย่างงานที่ลงมือทำ เริ่มจากปัญหาที่เจอ ไปถึงวิธีแก้และผลที่ได้',
            label_problem: 'ปัญหา',
            label_solution: 'วิธีแก้ไข',
            label_result: 'ผลลัพธ์',
            notes_eyebrow: 'บันทึก',
            notes_title: 'Notes & Log',
            notes_intro: 'ความรู้และประสบการณ์จากการทำงานจริง',
            read_more: 'อ่านต่อ',
            contact_eyebrow: 'ติดต่อ',
            contact_title: 'ช่องทางติดต่อ',
            footer_role: 'IT Infrastructure & System Specialist',
            rights: 'สงวนลิขสิทธิ์',
        },

        hero: {
            name: 'Cheeptan Yenlad',
            name_th: 'ชีพธนา เย็นลับ',
            role: 'IT Infrastructure & System Specialist',
            bio: 'ดูแลระบบ IT Infrastructure, Virtualization และ Network Security ให้ผู้ใช้งานกว่า 200 คน มุ่งเน้นระบบที่เสถียร (High Availability) ข้อมูลที่ปลอดภัย และกู้คืนได้เมื่อเกิดเหตุ',
            status: 'เปิดรับงานฟรีแลนซ์',
            location: 'ตลิ่งชัน กรุงเทพฯ',
            photo_alt: 'รูปของ Cheeptan Yenlad',
        },

        about: {
            experience: [
                {
                    title: 'IT Infrastructure & System Specialist',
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
                title: 'ดูแลผู้ใช้ 50–200 คนและระบบ Server บน VMware',
                tags: ['VMware', 'User Support'],
                problem: 'ผู้ใช้จำนวนมากพึ่งระบบไอทีทุกวัน ระบบที่ล่มกระทบการทำงานทั้งองค์กร',
                solution: 'ดูแลระบบ Server บน VMware และให้การสนับสนุนด้านไอทีอย่างครอบคลุม',
                result: 'มุ่งให้ระบบมี uptime สูงสุด และลดการหยุดระบบที่ไม่ได้วางแผน',
            },
            {
                title: 'วางความปลอดภัยเครือข่ายด้วย Fortinet',
                tags: ['Fortinet', 'VLAN'],
                problem: 'ต้องป้องกันการเข้าถึงที่ไม่ได้รับอนุญาต และจัดสรร Bandwidth ให้เครือข่ายเสถียร',
                solution: 'ตั้งค่า Fortinet Firewall, Switch และ Access Point พร้อมแบ่ง VLAN และกำหนด Policy',
                result: 'ควบคุมการเข้าถึงเครือข่ายได้ และการใช้ Bandwidth เป็นไปอย่างเสถียร',
            },
            {
                title: 'จัดระเบียบสิทธิ์การใช้งานด้วย GPO และ Active Directory',
                tags: ['Active Directory', 'GPO'],
                problem: 'สิทธิ์การใช้งานของพนักงานต้องตรงตามนโยบาย และเครื่อง Client ต้องปลอดภัยขึ้น',
                solution: 'ออกแบบและบริหาร Group Policy (GPO) บน Active Directory',
                result: 'เครื่อง Client ปลอดภัยขึ้น และสิทธิ์การใช้งานเป็นระเบียบตามนโยบายบริษัท',
            },
            {
                title: 'ระบบ Backup และ NAS ที่กู้คืนได้จริง',
                tags: ['Backup', 'NAS'],
                problem: 'ข้อมูลสำคัญต้องไม่สูญหาย และต้อง Restore ได้ทันทีเมื่อเกิดเหตุฉุกเฉิน',
                solution: 'ดูแลระบบ Backup และ NAS พร้อมตรวจความถูกต้องของข้อมูลสม่ำเสมอ',
                result: 'ข้อมูลสำคัญพร้อม Restore เมื่อเกิดเหตุ',
            },
        ],

        notes: [
            {
                title: '[ตัวอย่าง] บทเรียนจากการย้ายระบบ Server',
                summary: '[ตัวอย่าง] สรุป 2–3 บรรทัด: เจอปัญหาอะไร เรียนรู้อะไร และจะทำต่างไปอย่างไรครั้งหน้า',
                url: '',
            },
            {
                title: '[ตัวอย่าง] Backup ที่กู้คืนไม่ได้ ก็เท่ากับไม่มี Backup',
                summary: '[ตัวอย่าง] สรุปสั้นๆ จากประสบการณ์ทดสอบการ Restore จริง',
                url: '',
            },
            {
                title: '[ตัวอย่าง] Checklist ก่อนปล่อยนโยบาย Firewall ใหม่',
                summary: '[ตัวอย่าง] สรุปขั้นตอนที่ใช้ตรวจก่อนเปลี่ยน Policy ให้ไม่กระทบผู้ใช้',
                url: '',
            },
        ],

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
        site_title: 'Cheeptan Yenlad — IT Infrastructure & System Specialist',
        meta_description: 'Keeping IT infrastructure, virtualization and network security running for 200+ users.',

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
            works_intro: 'Examples of work I have hands-on experience with: the problem, the fix, and the outcome.',
            label_problem: 'Problem',
            label_solution: 'Solution',
            label_result: 'Result',
            notes_eyebrow: 'Notes',
            notes_title: 'Notes & Log',
            notes_intro: 'Things I have learned from real work.',
            read_more: 'Read more',
            contact_eyebrow: 'Contact',
            contact_title: 'Get in touch',
            footer_role: 'IT Infrastructure & System Specialist',
            rights: 'All rights reserved.',
        },

        hero: {
            name: 'Cheeptan Yenlad',
            name_th: null,
            role: 'IT Infrastructure & System Specialist',
            bio: 'I keep IT infrastructure, virtualization and network security running for 200+ users, with a focus on high availability, data security, and recovery when things go wrong.',
            status: 'Open for freelance work',
            location: 'Taling Chan, Bangkok, Thailand',
            photo_alt: 'Photo of Cheeptan Yenlad',
        },

        about: {
            experience: [
                {
                    title: 'IT Infrastructure & System Specialist',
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
                title: 'Supporting 50–200 users and VMware-based servers',
                tags: ['VMware', 'User Support'],
                problem: 'Many users depend on IT every day, and an outage stops work across the whole organization.',
                solution: 'Maintain VMware-based servers and provide comprehensive IT support.',
                result: 'Aim for maximum uptime and fewer unplanned outages.',
            },
            {
                title: 'Network security with Fortinet',
                tags: ['Fortinet', 'VLAN'],
                problem: 'Block unauthorized access and keep bandwidth allocation stable across the network.',
                solution: 'Configure Fortinet firewalls, switches and access points, with VLAN segmentation and policy rules.',
                result: 'Access to the network is controlled and bandwidth stays stable.',
            },
            {
                title: 'Access control with GPO and Active Directory',
                tags: ['Active Directory', 'GPO'],
                problem: 'Employee access rights must match policy, and client machines need stronger security.',
                solution: 'Design and manage Group Policy (GPO) in Active Directory.',
                result: 'Client machines are more secure and access rights follow company policy.',
            },
            {
                title: 'Backup and NAS that can actually restore',
                tags: ['Backup', 'NAS'],
                problem: 'Critical data must not be lost, and it must be restorable immediately in an emergency.',
                solution: 'Maintain backup systems and NAS storage, and regularly verify data integrity.',
                result: 'Critical data is ready to restore when something goes wrong.',
            },
        ],

        notes: [
            {
                title: '[Sample] Lessons from a server migration',
                summary: '[Sample] Two or three lines: what went wrong, what I learned, and what I would do differently.',
                url: '',
            },
            {
                title: '[Sample] A backup you cannot restore is not a backup',
                summary: '[Sample] A short takeaway from a real restore test.',
                url: '',
            },
            {
                title: '[Sample] Checklist before rolling out new firewall policy',
                summary: '[Sample] The steps I use to change policy without disrupting users.',
                url: '',
            },
        ],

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
