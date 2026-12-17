/* -------------------------------------------------------------
   TMK-WEB — Interactive JavaScript Controller + Telegram Bot
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const mobileToggle = document.getElementById('mobileToggle');
    const mainNav = document.getElementById('mainNav');

    if (mobileToggle && mainNav) {
        mobileToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
        });

        // Close nav on click link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('active');
            });
        });
    }

    // 2. Header Scroll Effect
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.boxShadow = '0 10px 30px rgba(0,0,0,0.8)';
            header.style.padding = '12px 0';
        } else {
            header.style.boxShadow = 'none';
            header.style.padding = '16px 0';
        }
    });

    // 3. Interactive Calculator Logic
    let basePrices = {
        landing: { price: 19000, days: '3 – 5 дней', name: 'Лендинг' },
        corporate: { price: 45000, days: '7 – 10 дней', name: 'Многостраничный сайт' },
        shop: { price: 75000, days: 'от 14 дней', name: 'Интернет-магазин' },
        existing: { price: 0, days: 'По выбранным услугам', name: 'У меня есть сайт' }
    };

    let marketingPrices = {
        yandex: { price: 15000, name: 'Яндекс.Директ' },
        seo: { price: 18000, name: 'SEO продвижение' },
        smm: { price: 12000, name: 'Трафик VK / Telegram / MAX' },
        ai: { price: 35000, name: 'Продвижение в нейросетях AI (Алиса / ChatGPT / Gemini)' }
    };

    let extraPrices = {
        crm: { price: 5000, name: 'CRM' },
        pagespeed: { price: 5000, name: 'PageSpeed 95+' },
        payment: { price: 8000, name: 'Онлайн-оплата' },
        ozon: { price: 18000, name: 'Доставка OZON' },
        redesign: { price: 10000, name: 'Редизайн сайта' },
        privacy: { price: 15000, name: 'Доработка сайта по 152-ФЗ' },
        other: { price: 0, name: 'Другая услуга' }
    };

    const money = n => n.toLocaleString('ru-RU') + ' ₽';
    let currentCalcSummary = {};

    function updateCalculator() {
        const siteTypeRadio = document.querySelector('input[name="siteType"]:checked');
        const marketingCheckboxes = document.querySelectorAll('input[name="marketing"]:checked');
        const extraCheckboxes = document.querySelectorAll('input[name="extra"]:checked');

        let totalPrice = 0;
        let siteTypeName = 'Лендинг';
        let timeDays = '3 – 5 рабочих дней';
        let marketingNames = [];
        let extraNames = [];

        // Base Site
        if (siteTypeRadio && basePrices[siteTypeRadio.value]) {
            const siteObj = basePrices[siteTypeRadio.value];
            totalPrice += siteObj.price;
            siteTypeName = siteObj.name;
            timeDays = siteObj.days;
        }

        // Marketing Channels
        marketingCheckboxes.forEach(chk => {
            if (marketingPrices[chk.value]) {
                totalPrice += marketingPrices[chk.value].price;
                marketingNames.push(marketingPrices[chk.value].name);
            }
        });

        // Extras
        extraCheckboxes.forEach(chk => {
            if (extraPrices[chk.value]) {
                totalPrice += extraPrices[chk.value].price;
                const other = document.querySelector('.other-extra');
                extraNames.push(chk.value === 'other' && other.value.trim() ? other.value.trim() : extraPrices[chk.value].name);
            }
        });

        // Discount 20%
        const bundle = siteTypeRadio.value !== 'existing' && marketingNames.length > 0;
        const discountPrice = bundle ? Math.round(totalPrice * 0.8) : totalPrice;
        const priceText = totalPrice ? money(discountPrice) : 'По запросу';
        const pill = document.querySelector('.promo-pill');
        pill.hidden = !bundle;
        document.getElementById('summaryOldPrice').hidden = !bundle;
        document.querySelector('.price-dock strong').textContent = totalPrice ? 'Итого ' + priceText : priceText;
        document.querySelector('#calcForm button').textContent = totalPrice ? 'Получить смету' : 'Обсудить задачу';
        document.querySelector('.price-dock a').textContent = totalPrice ? 'Получить смету ↓' : 'Обсудить задачу ↓';

        // Update DOM
        const summaryType = document.getElementById('summaryType');
        const summaryMarketing = document.getElementById('summaryMarketing');
        const summaryExtras = document.getElementById('summaryExtras');
        const summaryTime = document.getElementById('summaryTime');
        const summaryOldPrice = document.getElementById('summaryOldPrice');
        const summaryPrice = document.getElementById('summaryPrice');
        const calcDetailsInput = document.getElementById('calcDetailsInput');

        if (summaryType) summaryType.textContent = siteTypeName;
        if (summaryMarketing) summaryMarketing.textContent = marketingNames.length ? marketingNames.join(', ') : 'Без рекламы';
        if (summaryExtras) summaryExtras.textContent = extraNames.length ? extraNames.join(', ') : 'Без опций';
        if (summaryTime) summaryTime.textContent = timeDays;
        if (summaryOldPrice) summaryOldPrice.textContent = totalPrice.toLocaleString('ru-RU') + ' ₽';
        if (summaryPrice) summaryPrice.textContent = priceText;

        currentCalcSummary = {
            type: siteTypeName,
            marketing: marketingNames.join(', ') || 'Без рекламы',
            extras: extraNames.join(', ') || 'Без доп. опций',
            time: timeDays,
            oldPrice: totalPrice.toLocaleString('ru-RU') + ' ₽',
            bundle, discountPrice: priceText
        };

        if (calcDetailsInput) {
            calcDetailsInput.value = `Тип: ${siteTypeName}; Реклама: ${marketingNames.join('+') || 'Нет'}; Опции: ${extraNames.join('+') || 'Нет'}; Итог: ${discountPrice} руб`;
        }
    }

    function showPrices() {
        const prices = { landing: basePrices.landing.price, catalog: basePrices.corporate.price,
            shop: basePrices.shop.price, ads: Math.min(...Object.values(marketingPrices).map(p=>p.price)),
            ozon: extraPrices.ozon.price, redesign: extraPrices.redesign.price, privacy: extraPrices.privacy.price };
        for (const el of document.querySelectorAll('[data-amount]')) {
            el.textContent = (el.dataset.amount === 'privacy' ? '' : 'от ') + money(prices[el.dataset.amount]);
        }
        for (const input of document.querySelectorAll('.calc-options input[value]')) {
            const group = { siteType: basePrices, marketing: marketingPrices, extra: extraPrices }[input.name];
            const item = group?.[input.value];
            if (!item) continue;
            const label = input.closest('label');
            const target = label.querySelector('.radio-content,.chk-title') || label.lastElementChild;
            let price = target.querySelector('.option-price');
            if (!price) {
                price = document.createElement('span');
                price.className = 'option-price';
                target.append(price);
            }
            price.textContent = input.value === 'other' ? 'По запросу' : money(item.price);
        }
        document.querySelectorAll('[data-site-type]').forEach(btn => {
            const item = basePrices[btn.dataset.siteType];
            btn.textContent = item.name + ' · ' + money(item.price);
        });
    }
    showPrices();

    // Prices and portfolio are stored as JSON in the repository for /admin.
    function renderPortfolio(items) {
        const grid = document.getElementById('portfolioGrid');
        if (!grid || !Array.isArray(items)) return;

        const cards = items.map(item => {
            const card = document.createElement('article');
            card.className = 'portfolio-card glass-card';
            card.dataset.category = (item.categories || []).join(' ');

            const thumb = document.createElement('div');
            thumb.className = 'portfolio-thumb';
            const image = document.createElement('img');
            image.src = item.image || '';
            image.alt = item.title || '';
            image.loading = 'lazy';
            image.decoding = 'async';
            thumb.append(image);
            const overlay = document.createElement('div');
            overlay.className = 'portfolio-overlay';
            const score = document.createElement('span');
            score.className = 'speed-pill';
            score.textContent = item.score || 'Проект онлайн';
            overlay.append(score);
            thumb.append(overlay);

            const content = document.createElement('div');
            content.className = 'portfolio-content';
            const category = document.createElement('span');
            category.className = 'case-cat';
            category.textContent = item.category || '';
            const title = document.createElement('h3');
            title.className = 'case-title';
            if (item.url && /^https?:\/\//i.test(item.url)) {
                const link = document.createElement('a');
                link.href = item.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.textContent = item.title || '';
                title.append(link);
            } else {
                title.textContent = item.title || '';
            }
            const description = document.createElement('p');
            description.className = 'case-desc';
            description.textContent = item.description || '';
            const tags = document.createElement('div');
            tags.className = 'case-tags';
            (item.tags || []).forEach(label => {
                const tag = document.createElement('span');
                tag.textContent = label;
                tags.append(tag);
            });
            content.append(category, title, description, tags);
            card.append(thumb, content);
            return card;
        });
        grid.replaceChildren(...cards);
        enrichCases();
        updatePortfolio();
    }

    window.tmkSiteDataPromise = fetch('content/site-data.json', {cache: 'no-cache'})
        .then(response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        });

    window.tmkSiteDataPromise
        .then(content => {
            if (content.prices?.base) basePrices = content.prices.base;
            if (content.prices?.marketing) marketingPrices = content.prices.marketing;
            if (content.prices?.extras) extraPrices = content.prices.extras;
            showPrices();
            syncMobileSiteType(document.querySelector('[name=siteType]:checked').value);
            renderPortfolio(content.portfolio);
            updateCalculator();
        })
        .catch(error => console.warn('Не удалось загрузить цены и портфолио:', error));

    // Radio card active state switcher
    document.querySelectorAll('.radio-card input').forEach(radio => {
        radio.addEventListener('change', () => {
            document.querySelectorAll('.radio-card').forEach(c => c.classList.remove('active'));
            radio.closest('.radio-card').classList.add('active');
            updateCalculator();
        });
    });

    // Checkbox card active state switcher
    document.querySelectorAll('.checkbox-card input').forEach(chk => {
        chk.addEventListener('change', () => {
            if (chk.checked) {
                chk.closest('.checkbox-card').classList.add('active');
            } else {
                chk.closest('.checkbox-card').classList.remove('active');
            }
            updateCalculator();
        });
    });

    document.querySelectorAll('.custom-checkbox input').forEach(chk => {
        chk.addEventListener('change', updateCalculator);
    });

    const mobileSiteType = document.querySelector('.mobile-site-type');
    const otherExtra = document.querySelector('.other-extra');
    const mobileSiteLabel = mobileSiteType.querySelector('summary span');
    const mobileSiteOptions = mobileSiteType.querySelectorAll('[data-site-type]');
    function syncMobileSiteType(value) {
        mobileSiteOptions.forEach(option => {
            const selected = option.dataset.siteType === value;
            option.classList.toggle('selected', selected);
            option.setAttribute('aria-pressed', String(selected));
            if (selected) mobileSiteLabel.textContent = option.textContent;
        });
    }
    mobileSiteOptions.forEach(option => {
        option.addEventListener('click', () => {
            const radio = document.querySelector(`input[name="siteType"][value="${option.dataset.siteType}"]`);
            if (!radio) return;
            radio.checked = true;
            radio.dispatchEvent(new Event('change', { bubbles: true }));
            mobileSiteType.open = false;
            mobileSiteType.querySelector('summary').focus();
        });
    });
    document.querySelectorAll('input[name="siteType"]').forEach(radio => {
        radio.addEventListener('change', () => syncMobileSiteType(radio.value));
        if (radio.checked) syncMobileSiteType(radio.value);
    });
    document.addEventListener('click', event => {
        if (!mobileSiteType.contains(event.target)) mobileSiteType.open = false;
    });
    mobileSiteType.addEventListener('keydown', event => {
        if (event.key === 'Escape' && mobileSiteType.open) {
            mobileSiteType.open = false;
            mobileSiteType.querySelector('summary').focus();
        }
    });
    const otherCheck = document.querySelector('input[name="extra"][value="other"]');
    otherCheck.addEventListener('change', () => { otherExtra.hidden = !otherCheck.checked; });
    otherExtra.addEventListener('input', updateCalculator);

    // Initialize Calculator
    updateCalculator();

    // 4. Portfolio Filters
    const cases = {
        'Мастер Лодок': 'Найти дилера и подобрать мотор',
        'Горный магний': 'Принимать заказы напрямую от покупателей',
        'OERSTED': 'Показать ассортимент завода архитекторам и заказчикам',
        'Энергосфера': 'Помочь предприятиям выбрать испытания',
        'Алёна Урсова': 'Показать картины, доступные для покупки',
        'Интегро-Дом': 'Получать обращения на строительство домов',
        'Алтын-Трава': 'Продавать продукцию через собственный магазин',
        'Уфашинторг': 'Упростить подбор шин и дисков',
        'B4C Design': 'Представить инженерные решения клиентам',
        'Ixen Motors Ufa / Peugeot / Citroen': 'Записывать клиентов на тест-драйв',
        'Futurewheels': 'Подбирать диски по параметрам автомобиля',
        'Вип-Арт': 'Продавать билеты из афиши',
        'Мастер Фургон': 'Подобрать комплект под марку фургона',
        'РусЛесТорг': 'Принимать запросы на расчёт пиломатериалов',
        'СПРИН': 'Помочь предприятиям подобрать оборудование'
    };
    function enrichCases() {
        for (const card of document.querySelectorAll('#portfolioGrid .portfolio-content')) {
            if (card.querySelector('.case-action')) continue;
            const name = card.querySelector('.case-title').textContent.trim();
            const desc = card.querySelector('.case-desc');
            const type = /лендинг/i.test(desc.textContent) ? 'landing' : /интернет-магазин/i.test(desc.textContent) ? 'shop' : 'corporate';
            const plan = basePrices[type];
            if (cases[name]) {
                const goal = document.createElement('strong');
                goal.className = 'case-goal';
                goal.textContent = cases[name];
                desc.before(goal);
            }
            const estimate = document.createElement('p');
            estimate.className = 'case-estimate';
            estimate.textContent = 'Похожий сайт от ' + money(plan.price) + ' · ' + plan.days;
            const action = document.createElement('button');
            action.type = 'button';
            action.className = 'btn btn-outline case-action open-modal-btn';
            action.textContent = 'Хочу похожий сайт';
            action.dataset.service = 'Сайт как у «' + name + '»';
            card.append(estimate,action);
        }
    }
    enrichCases();
    const filterBtns = document.querySelectorAll('#portfolioFilters .filter-btn');
    const portfolioMore = document.getElementById('portfolioMore');
    let portfolioExpanded = false;

    function updatePortfolio() {
        const filter = document.querySelector('#portfolioFilters .active')?.dataset.filter || 'all';
        const previewSize = 6;
        let matches = 0;
        document.querySelectorAll('#portfolioGrid .portfolio-card').forEach(card => {
            const matchesFilter = filter === 'all' || card.dataset.category.split(' ').includes(filter);
            if (matchesFilter) matches++;
            card.hidden = !matchesFilter || (!portfolioExpanded && matches > previewSize);
        });
        if (portfolioMore) portfolioMore.hidden = portfolioExpanded || matches <= previewSize;
    }

    portfolioMore?.addEventListener('click', () => {
        portfolioExpanded = true;
        updatePortfolio();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            portfolioExpanded = false;
            updatePortfolio();
        });
    });
    updatePortfolio();

    // 5. FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        questionBtn.setAttribute('aria-expanded', 'false');
        questionBtn.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            
            // Close all
            faqItems.forEach(i => {
                i.classList.remove('open');
                i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            });

            // Toggle clicked
            if (!isOpen) {
                item.classList.add('open');
                questionBtn.setAttribute('aria-expanded', 'true');
            }
        });
    });

    const quickContact = document.querySelector('.quick-contact');
    const dock = document.querySelector('.price-dock');
    const inView = new Set();
    const observer = new IntersectionObserver(entries => {
        for (const e of entries) {
            if (e.isIntersecting) inView.add(e.target.id);
            else inView.delete(e.target.id);
        }
        dock.hidden = !inView.has('calculator') || inView.has('calcForm') || inView.has('summaryPrice');
        quickContact.hidden = ['hero','calculator','contacts'].some(id => inView.has(id));
        if (quickContact.hidden) quickContact.open = false;
    });
    for (const id of ['hero','calculator','summaryPrice','calcForm','contacts']) observer.observe(document.getElementById(id));
    document.addEventListener('click', event => {
        if (quickContact.open && (!quickContact.contains(event.target) || event.target.closest('a'))) {
            quickContact.open = false;
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && quickContact.open) {
            quickContact.open = false;
            quickContact.querySelector('summary').focus();
        }
    });

    // 6. Modal Callbacks
    const modalBackdrop = document.getElementById('modalBackdrop');
    const mobileServices = matchMedia('(max-width: 600px)');
    const serviceList = document.querySelector('.service-list');
    const preview = document.querySelector('.service-preview');
    function showMobileServices() {
        if (!mobileServices.matches) {
            preview.close();
            return;
        }
        if (serviceList.childElementCount) return;
        document.querySelectorAll('#services .service-card').forEach(card => {
            const tile = document.createElement('button');
            tile.type = 'button';
            tile.setAttribute('aria-haspopup', 'dialog');
            const banner = document.createElement('span');
            banner.className = 'service-banner ' + card.dataset.art;
            banner.setAttribute('aria-hidden', 'true');
            const title = document.createElement('span');
            const bonus = card.querySelector('.ads-bonus');
            if (bonus) title.append(bonus.cloneNode(true));
            title.append(card.dataset.summary || card.querySelector('.service-title').textContent);
            const meta = document.createElement('small');
            meta.textContent = 'Подробнее';
            const caption = document.createElement('span');
            caption.className = 'service-caption';
            caption.textContent = card.dataset.caption || '';
            const amount = card.querySelector('[data-amount]').cloneNode(true);
            tile.append(banner, title, caption, amount, meta);
            tile.addEventListener('click', () => {
                const detail = card.cloneNode(true);
                detail.querySelector('.service-title').id = 'preview-title';
                detail.querySelector('.open-modal-btn').onclick = () => {
                    preview.close();
                    card.querySelector('.open-modal-btn').click();
                };
                const content = preview.querySelector('.preview-content');
                content.classList.toggle('extra-services', !!card.closest('.extra-services'));
                content.replaceChildren(detail);
                preview.showModal();
                preview.scrollTop = 0;
            });
            serviceList.append(tile);
        });
    }
    mobileServices.addEventListener('change', showMobileServices);
    showMobileServices();
    const modalClose = document.getElementById('modalClose');
    const modalTitle = document.getElementById('modalTitle');
    const modalServiceInput = document.getElementById('modalServiceInput');

    document.addEventListener('click', e => {
        const btn = e.target.closest('.open-modal-btn');
        if (!btn || btn.closest('.service-preview')) return;
        const name = btn.dataset.service;
        modalTitle.textContent = name;
        modalServiceInput.value = name;
        modalBackdrop.classList.add('active');
        document.getElementById('modalPhone').focus();
        trackGoal(btn.closest('.portfolio-card') ? 'case_open' : 'service_open');
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') modalBackdrop.classList.remove('active');
    });
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            modalBackdrop.classList.remove('active');
        });
    }

    if (modalBackdrop) {
        modalBackdrop.addEventListener('click', (e) => {
            if (e.target === modalBackdrop) {
                modalBackdrop.classList.remove('active');
            }
        });
    }

    // 7. Toast Notifications & Form Submissions
    const toast = document.getElementById('toast');
    const toastTitle = document.getElementById('toastTitle');
    const toastMsg = document.getElementById('toastMsg');

    function showToast(title, message) {
        if (toastTitle) toastTitle.textContent = title;
        if (toastMsg) toastMsg.textContent = message;
        if (toast) {
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 4000);
        }
    }

    function trackGoal(goal) {
        if (!goal) return;
        try {
            window.ym?.(94724643, 'reachGoal', goal);
        } catch (error) {
            console.warn('Метрика недоступна', error);
        }
    }

    const draft = document.getElementById('draft');
    const text = draft.querySelector('textarea');
    for (const link of document.querySelectorAll('.contacts-info .messenger-actions a')) {
        draft.querySelector('.messenger-actions').append(link.cloneNode(true));
    }
    function prepare(form, lines) {
        const phone = form.querySelector('input[type=tel]');
        if (phone.value && phone.value.replace(/\D/g,'').length !== 11) {
            phone.setCustomValidity('Введите номер полностью или оставьте поле пустым.');
            phone.reportValidity();
            phone.oninput = () => phone.setCustomValidity('');
            return;
        }
        modalBackdrop.classList.remove('active');
        text.value = ['Здравствуйте!', ...lines, phone.value && 'Телефон: '+phone.value].filter(Boolean).join('\n');
        draft.dataset.source = form.id;
        draft.querySelector('#copyDraft').textContent = 'Скопировать текст';
        draft.showModal();
        trackGoal(form.id + '_draft');
    }
    draft.querySelector('#copyDraft').onclick = async function () {
        try {
            await navigator.clipboard.writeText(text.value);
            this.textContent = 'Скопировано. Откройте чат ниже';
            trackGoal('draft_copy');
        } catch {
            text.focus();
            text.select();
            this.textContent = 'Скопируйте выделенный текст';
        }
    };
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        if (!link) return;
        const goal = link.protocol === 'tel:' ? 'phone_click' :
            link.hostname === 'max.ru' ? 'max_click' : link.hostname === 't.me' ? 'telegram_click' : '';
        if (!goal) return;
        trackGoal(goal);
        if (link.closest('#draft') && goal !== 'phone_click') trackGoal(draft.dataset.source + '_chat');
    });
    document.querySelector('.calc-options').addEventListener('change',()=>trackGoal('calc_start'),{once:true});
    document.getElementById('calcForm').onsubmit = function(e) {
        e.preventDefault();
        const c = currentCalcSummary;
        prepare(this,['Хочу получить смету.',c.type,c.marketing,c.extras,
            'Ориентир: '+c.discountPrice+(c.bundle?' со скидкой 20%':'')]);
    };

    const taskSelect = document.getElementById('userTask');
    const taskPicker = document.querySelector('.task-picker');
    if (taskSelect && taskPicker) {
        const summary = taskPicker.querySelector('summary');
        const options = taskPicker.querySelector('.task-options');
        function syncTaskPicker() {
            summary.textContent = taskSelect.selectedOptions[0].textContent;
            options.querySelectorAll('button').forEach(button => {
                const selected = button.value === taskSelect.value;
                button.classList.toggle('selected', selected);
                button.setAttribute('aria-pressed', String(selected));
            });
        }
        Array.from(taskSelect.options).forEach(option => {
            const button = document.createElement('button');
            button.type = 'button';
            button.value = option.value;
            button.textContent = option.textContent;
            button.addEventListener('click', () => {
                taskSelect.value = option.value;
                taskSelect.dispatchEvent(new Event('change', { bubbles: true }));
                taskPicker.open = false;
                summary.focus();
            });
            options.appendChild(button);
        });
        taskSelect.addEventListener('change', syncTaskPicker);
        taskSelect.form.addEventListener('reset', () => setTimeout(syncTaskPicker, 0));
        document.addEventListener('click', event => {
            if (!taskPicker.contains(event.target)) taskPicker.open = false;
        });
        taskPicker.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                taskPicker.open = false;
                summary.focus();
            }
        });
        syncTaskPicker();
    }

    document.getElementById('contactForm').onsubmit = function(e) {
        e.preventDefault();
        const name = document.getElementById('userName').value.trim();
        prepare(this,[name && 'Меня зовут '+name, 'Интересует: '+taskSelect.value, document.getElementById('userMsg').value.trim()]);
    };
    document.getElementById('modalForm').onsubmit = function(e) {
        e.preventDefault();
        prepare(this,['Интересует: '+modalServiceInput.value]);
    };

    const artwork = document.querySelector('.offer-art');
    new IntersectionObserver(([entry]) => {
        artwork.classList.toggle('in-view', entry.isIntersecting);
    }).observe(artwork);

    const quoteDialog = document.getElementById('quoteDialog');
    document.querySelector('.offer-action').onclick = () => {
        const links = [...quickContact.querySelectorAll('a[target]')].map(a => {
            const link = a.cloneNode(true);
            link.onclick = () => trackGoal('offer_chat');
            return link;
        });
        quoteDialog.querySelector('[role=status]').replaceChildren(...links);
        quoteDialog.showModal();
        trackGoal('offer_open');
    };
    quoteDialog.querySelector('.modal-close').onclick = () => quoteDialog.close();

    // Phone Auto Format
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            if (val.startsWith('7') || val.startsWith('8')) {
                val = val.substring(1);
            }
            if (val.length > 10) val = val.substring(0, 10);

            let formatted = '+7 ';
            if (val.length > 0) formatted += '(' + val.substring(0, 3);
            if (val.length >= 3) formatted += ') ' + val.substring(3, 6);
            if (val.length >= 6) formatted += '-' + val.substring(6, 8);
            if (val.length >= 8) formatted += '-' + val.substring(8, 10);

            e.target.value = val.length === 0 ? '' : formatted;
        });
    });
});
