/* -------------------------------------------------------------
   TMK-WEB — Interactive JavaScript Controller + Telegram Bot
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // 0. Telegram Bot Configuration
    const TG_BOT_TOKEN = '8810758612:AAEpvVanXYog58IeR4vMtPjheN2dLEyEqnk';
    let TG_CHAT_ID = localStorage.getItem('tmk_tg_chat_id') || '';

    // Auto-fetch Chat ID from Telegram getUpdates (prioritizing Group Chats starting with -)
    async function getOrFetchChatId() {
        try {
            const resp = await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/getUpdates`);
            const data = await resp.json();
            if (data.ok && data.result && data.result.length > 0) {
                // 1. First search for Group Chat ID (starts with -)
                for (let i = data.result.length - 1; i >= 0; i--) {
                    const update = data.result[i];
                    const msg = update.message || update.channel_post || (update.my_chat_member && update.my_chat_member.chat);
                    if (msg) {
                        const chatObj = msg.chat || msg;
                        if (chatObj && chatObj.id && String(chatObj.id).startsWith('-')) {
                            TG_CHAT_ID = chatObj.id;
                            localStorage.setItem('tmk_tg_chat_id', TG_CHAT_ID);
                            return TG_CHAT_ID;
                        }
                    }
                }
                // 2. Fallback to private user chat ID
                if (!TG_CHAT_ID) {
                    for (let i = data.result.length - 1; i >= 0; i--) {
                        const update = data.result[i];
                        const msg = update.message || update.channel_post;
                        if (msg && msg.chat && msg.chat.id) {
                            TG_CHAT_ID = msg.chat.id;
                            localStorage.setItem('tmk_tg_chat_id', TG_CHAT_ID);
                            return TG_CHAT_ID;
                        }
                    }
                }
            }
        } catch (err) {
            console.error('Failed to fetch Telegram Chat ID:', err);
        }
        return TG_CHAT_ID;
    }

    async function sendTelegramNotification(htmlText) {
        const chatId = await getOrFetchChatId();
        if (!chatId) {
            console.warn('Telegram Chat ID missing. Please add @tmkweb_bot to your Telegram Group!');
            return;
        }

        try {
            const response = await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: htmlText,
                    parse_mode: 'HTML'
                })
            });
            return response.ok && (await response.json()).ok === true;
        } catch (error) {
            console.error('Error sending Telegram notification:', error);
        }
    }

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
        landing: { price: 25000, days: '3 – 5 дней', name: 'Лендинг' },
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
        other: { price: 0, name: 'Другая услуга' }
    };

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
        const discountPrice = Math.round(totalPrice * 0.8);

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
        if (summaryPrice) summaryPrice.textContent = discountPrice.toLocaleString('ru-RU') + ' ₽';

        currentCalcSummary = {
            type: siteTypeName,
            marketing: marketingNames.join(', ') || 'Без рекламы',
            extras: extraNames.join(', ') || 'Без доп. опций',
            time: timeDays,
            oldPrice: totalPrice.toLocaleString('ru-RU') + ' ₽',
            discountPrice: discountPrice.toLocaleString('ru-RU') + ' ₽'
        };

        if (calcDetailsInput) {
            calcDetailsInput.value = `Тип: ${siteTypeName}; Реклама: ${marketingNames.join('+') || 'Нет'}; Опции: ${extraNames.join('+') || 'Нет'}; Итог: ${discountPrice} руб`;
        }
    }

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
        updatePortfolio();
    }

    window.tmkSiteDataPromise = fetch('content/site-data.json')
        .then(response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        });

    window.tmkSiteDataPromise
        .then(content => {
            if (content.prices?.base) basePrices = content.prices.base;
            if (content.prices?.marketing) marketingPrices = content.prices.marketing;
            if (content.prices?.extras) extraPrices = content.prices.extras;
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
    const mobileContacts = window.matchMedia('(max-width: 600px)');
    const heroObserver = new IntersectionObserver(([entry]) => {
        quickContact.hidden = !mobileContacts.matches || entry.boundingClientRect.bottom > 0;
        if (quickContact.hidden) quickContact.open = false;
    });
    function syncQuickContact() {
        heroObserver.disconnect();
        quickContact.hidden = true;
        quickContact.open = false;
        if (mobileContacts.matches) heroObserver.observe(document.getElementById('hero'));
    }
    mobileContacts.addEventListener('change', syncQuickContact);
    syncQuickContact();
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
            title.textContent = card.dataset.summary || card.querySelector('.service-title').textContent;
            const meta = document.createElement('small');
            meta.textContent = 'Подробнее';
            const caption = document.createElement('span');
            caption.className = 'service-caption';
            caption.textContent = card.dataset.caption || '';
            tile.append(banner, title, caption, meta);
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

    document.querySelectorAll('.open-modal-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const serviceName = btn.getAttribute('data-service') || 'Проект';
            if (modalTitle) modalTitle.textContent = `Рассчитать стоимость: ${serviceName}`;
            if (modalServiceInput) modalServiceInput.value = serviceName;
            if (modalBackdrop) modalBackdrop.classList.add('active');
        });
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

    const serviceGoals = {
        'Доставка OZON для бизнеса': 'ozon_lead',
        'Редизайн вашего сайта': 'redesign_lead'
    };

    async function submitLead(form, message, goal) {
        const button = form.querySelector('button[type="submit"]');
        if (button.disabled) return false;
        button.disabled = true;
        try {
            if (await sendTelegramNotification(message)) {
                trackGoal(goal);
                return true;
            }
            showToast('Не удалось отправить заявку', 'Повторите попытку или свяжитесь с нами по телефону.');
            return false;
        } finally {
            button.disabled = false;
        }
    }

    document.querySelectorAll('.promo-action a').forEach(link => {
        link.addEventListener('click', () => trackGoal('promo20_chat'));
    });

    // Form Handlers & Telegram Dispatcher
    const calcForm = document.getElementById('calcForm');
    if (calcForm) {
        calcForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const phone = document.getElementById('calcPhone').value;

            // Formatted Telegram Message
            const tgMsg = `🔥 <b>НОВАЯ ЗАЯВКА ИЗ КАЛЬКУЛЯТОРА!</b>\n\n` +
                          `📱 <b>Телефон:</b> <code>${phone}</code>\n` +
                          `🌐 <b>Тип сайта:</b> ${currentCalcSummary.type}\n` +
                          `📈 <b>Реклама:</b> ${currentCalcSummary.marketing}\n` +
                          `⚙️ <b>Доп. опции:</b> ${currentCalcSummary.extras}\n` +
                          `⏱ <b>Сроки:</b> ${currentCalcSummary.time}\n` +
                          `💰 <b>Итоговая цена (со скидкой 20%):</b> <b>${currentCalcSummary.discountPrice}</b> (без скидки: ${currentCalcSummary.oldPrice})`;

            if (!await submitLead(calcForm, tgMsg, currentCalcSummary.marketing !== 'Без рекламы' ? 'promo20_lead' : null)) return;

            showToast('Скидка 20% забронирована!', `Спасибо! Наш специалист перезвонит на номер ${phone} в течение 15 минут.`);
            calcForm.reset();
            updateCalculator();
        });
    }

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

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('userName').value;
            const phone = document.getElementById('userPhone').value;
            const task = document.getElementById('userTask').value;
            const msg = document.getElementById('userMsg').value || 'Без комментария';

            const tgMsg = `🚀 <b>НОВАЯ ЗАЯВКА НА РАЗРАБОТКУ!</b>\n\n` +
                          `👤 <b>Имя:</b> ${name}\n` +
                          `📱 <b>Телефон:</b> <code>${phone}</code>\n` +
                          `🎯 <b>Интересует:</b> ${task}\n` +
                          `💬 <b>Комментарий:</b> ${msg}`;

            if (!await submitLead(contactForm, tgMsg, serviceGoals[task])) return;

            showToast('Заявка успешно принята!', 'Мы уже обрабатываем ваше обращение и скоро свяжемся с вами.');
            contactForm.reset();
        });
    }

    const modalForm = document.getElementById('modalForm');
    if (modalForm) {
        modalForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const phone = document.getElementById('modalPhone').value;
            const service = document.getElementById('modalServiceInput').value || 'Консультация';

            const tgMsg = `⚡ <b>БЫСТРЫЙ ЗАПРОС РАСЧЕТА СТОИМОСТИ!</b>\n\n` +
                          `🎯 <b>Услуга:</b> ${service}\n` +
                          `📱 <b>Телефон:</b> <code>${phone}</code>`;

            if (!await submitLead(modalForm, tgMsg, serviceGoals[service])) return;

            if (modalBackdrop) modalBackdrop.classList.remove('active');
            showToast('Запрос отправлен!', 'Наш менеджер свяжется с вами в течение 15 минут.');
            modalForm.reset();
        });
    }

    const artwork = document.querySelector('.offer-art');
    new IntersectionObserver(([entry]) => {
        artwork.classList.toggle('in-view', entry.isIntersecting);
    }).observe(artwork);

    const quoteDialog = document.getElementById('quoteDialog');
    const quoteForm = document.getElementById('quoteForm');
    const quoteStatus = quoteDialog.querySelector('[role="status"]');
    const sendQuote = quoteForm.querySelector('button');
    const attachment = quoteForm.elements.quote;
    const smtpQuote = quoteForm.action.startsWith('https://') && new URL(quoteForm.action).origin !== location.origin;
    const hostedQuote = !smtpQuote && !['localhost', '127.0.0.1'].includes(location.hostname) && location.protocol !== 'file:';
    const quoteIntro = quoteDialog.querySelector('p');
    function showQuoteChats(manual = true) {
        if (manual) {
            quoteForm.hidden = true;
            quoteIntro.textContent = 'Откройте чат с TMK-WEB и прикрепите коммерческое предложение. Укажите номер телефона для обратной связи.';
        }
        const links = [...document.querySelectorAll('.quick-contact a[target="_blank"]')].map(source => {
            const link = source.cloneNode(false);
            link.addEventListener('click', () => trackGoal('quote25_chat'));
            link.className = 'btn btn-outline';
            const icon = source.querySelector('img').cloneNode();
            icon.className = 'max-icon-btn';
            link.append(icon, source.textContent.trim());
            return link;
        });
        quoteStatus.replaceChildren(...links);
    }
    document.querySelector('.offer-action').addEventListener('click', () => {
        if (!sendQuote.disabled) {
            quoteStatus.textContent = '';
            quoteForm.hidden = false;
            if (hostedQuote) {
                quoteIntro.textContent = 'Приложите КП и нажмите «Отправить файл». В меню выберите чат TMK-WEB в MAX или Telegram (@tmkvru). Или откройте чат ниже и прикрепите файл вручную.';
                showQuoteChats(!navigator.canShare || !navigator.share);
            }
        }
        quoteDialog.showModal();
        trackGoal('quote25_open');
    });
    quoteDialog.querySelector('.modal-close').onclick = () => quoteDialog.close();
    quoteDialog.onclick = event => {
        if (event.target === quoteDialog && !quoteDialog.matches(':hover')) quoteDialog.close();
    };
    attachment.onchange = () => {
        const file = attachment.files[0];
        attachment.setCustomValidity(!file || (file.size && file.size <= 10 * 1024 * 1024 &&
            /\.(pdf|docx?|xlsx?|jpe?g|png)$/i.test(file.name)) ? '' :
            'Выберите непустой файл указанного формата до 10 МБ.');
        attachment.reportValidity();
    };
    quoteForm.onsubmit = async event => {
        event.preventDefault();
        if (sendQuote.disabled) return;
        if (location.protocol === 'file:') {
            const link = document.createElement('a');
            link.href = 'http://localhost:3000/#offer-title';
            link.textContent = 'Откройте локальный сайт для отправки файла';
            quoteStatus.replaceChildren(link);
            return;
        }
        if (hostedQuote) {
            const data = {
                files: [attachment.files[0]],
                text: 'КП для расчёта скидки 25%. Мой телефон ' + quoteForm.elements.phone.value
            };
            if (!navigator.canShare(data)) return showQuoteChats();
            try {
                await navigator.share(data);
                trackGoal('quote25_share');
                quoteForm.reset();
                quoteDialog.close();
            } catch (error) {
                if (error.name !== 'AbortError') showQuoteChats();
            }
            return;
        }
        sendQuote.disabled = true;
        quoteStatus.textContent = 'Отправляем файл…';
        try {
            const response = await fetch(quoteForm.action, {
                method: 'POST', body: new FormData(quoteForm)
            });
            if (response.status === 429) {
                quoteStatus.textContent = 'Слишком много запросов. Попробуйте позже.';
                return;
            }
            if ([413, 415].includes(response.status)) {
                quoteStatus.textContent = 'Проверьте размер и формат файла. Попробуйте прикрепить PDF до 10 МБ.';
                return;
            }
            if (!response.ok || !(await response.json()).saved) throw new Error();
            quoteForm.reset();
            quoteForm.hidden = true;
            quoteStatus.textContent = smtpQuote ? 'Предложение отправлено. Спасибо!' : 'Файл сохранён локально.';
        } catch {
            quoteStatus.textContent = 'Не удалось отправить файл. Повторите попытку.';
        } finally {
            sendQuote.disabled = false;
        }
    };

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
