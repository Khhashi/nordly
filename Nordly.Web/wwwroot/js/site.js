(() => {
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const canAnimate = () => !reducedMotion.matches && typeof Element.prototype.animate === 'function';

	// Bildet man trykker på får samme navn som hovedbildet på produktsiden, så nettleseren lar det gli over.
	const photoTransitionName = 'product-photo';
	let transitionImage = null;
	document.addEventListener('click', event => {
		const link = event.target.closest('.product-card a, .hero-visual a, .hero-scene');
		if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const image = link.closest('.product-card, .hero-visual, .hero-scene')?.querySelector('img');
		if (!image) return;
		const mainImage = document.querySelector('[data-gallery-main]');
		if (mainImage) mainImage.style.viewTransitionName = 'none';
		if (transitionImage) transitionImage.style.viewTransitionName = '';
		image.style.viewTransitionName = photoTransitionName;
		transitionImage = image;
	});
	window.addEventListener('pageshow', event => {
		if (!event.persisted) return;
		if (transitionImage) transitionImage.style.viewTransitionName = '';
		document.querySelector('[data-gallery-main]')?.style.removeProperty('view-transition-name');
		transitionImage = null;
	});

	// Fraktkalkulatoren på siden om levering. Grensen og prisen kommer fra serveren.
	const shipping = document.querySelector('[data-shipping-calculator]');
	if (shipping) {
		const slider = shipping.querySelector('input');
		const kroner = amount => `${String(amount).replace(/\B(?=(\d{3})+$)/g, '\u00a0')} kr`;
		const updateShipping = () => {
			const amount = Number(slider.value);
			const left = Number(shipping.dataset.threshold) - amount;
			slider.style.setProperty('--fill', `${(amount - slider.min) / (slider.max - slider.min) * 100}%`);
			slider.setAttribute('aria-valuetext', kroner(amount));
			shipping.querySelector('[data-shipping-amount]').textContent = kroner(amount);
			shipping.querySelector('[data-shipping-cost]').textContent = left > 0 ? kroner(shipping.dataset.cost) : 'Gratis';
			shipping.querySelector('[data-shipping-left]').textContent = left > 0 ? `${kroner(left)} til gratis levering` : 'Du har nådd grensen';
		};
		slider.addEventListener('input', updateShipping);
		updateShipping();
		shipping.querySelector('[data-shipping-tool]').hidden = false;
	}

	// Siste siffer logger inn, så kunden slipper å trykke på knappen. Knappen låses så koden ikke sendes to ganger.
	// Lytter på hele siden, fordi kodeskjemaet også kan komme inn i innloggingspanelet etter at siden er lastet.
	document.addEventListener('submit', event => {
		if (event.target.matches?.('[data-code-form]')) event.target.querySelector('button').disabled = true;
	});
	document.addEventListener('input', event => {
		const input = event.target.closest?.('[data-code-form] .code-input');
		if (input && /^[0-9]{6}$/.test(input.value) && !input.form.querySelector('button').disabled) input.form.requestSubmit();
	});

	// Krysset i søkefelt og nedtrekkslister setter feltet tilbake til start og sier fra til resten av siden.
	document.addEventListener('click', event => {
		const button = event.target.closest('.field-clear');
		const field = button?.closest('.clearable')?.querySelector('input, select');
		if (!field) return;
		event.preventDefault();
		if (field.tagName === 'SELECT') field.selectedIndex = 0;
		else field.value = '';
		field.dispatchEvent(new Event('input', { bubbles: true }));
		field.dispatchEvent(new Event('change', { bubbles: true }));
		field.focus({ preventScroll: true });
	});

	const copyButton = document.querySelector('[data-copy]');
	if (copyButton) {
		const label = copyButton.querySelector('[data-copy-label]');
		const status = document.querySelector('[data-copy-status]');
		let resetTimer;
		copyButton.hidden = false;
		copyButton.addEventListener('click', async () => {
			copyButton.disabled = true;
			window.clearTimeout(resetTimer);
			try {
				if (navigator.clipboard?.writeText) {
					try {
						await navigator.clipboard.writeText(copyButton.dataset.copy);
					} catch {
						copyWithSelection(copyButton.dataset.copy);
					}
				} else {
					copyWithSelection(copyButton.dataset.copy);
				}
				label.textContent = 'Kopiert';
				status.textContent = 'E-postadressen er kopiert.';
			} catch {
				label.textContent = 'Prøv igjen';
				status.textContent = 'Kunne ikke kopiere adressen. Du kan markere og kopiere e-postadressen over.';
			} finally {
				copyButton.disabled = false;
				resetTimer = window.setTimeout(() => {
					label.textContent = 'Kopier adressen';
					status.textContent = '';
				}, 2500);
			}
		});
	}

	function copyWithSelection(value) {
		const field = document.createElement('textarea');
		field.value = value;
		field.setAttribute('readonly', '');
		field.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
		document.body.appendChild(field);
		field.select();
		const copied = document.execCommand('copy');
		field.remove();
		if (!copied) throw new Error('Kopiering støttes ikke i denne nettleseren.');
	}

	// Viser hvor varen havner: bildet flyr til kurvlinjen.
	const flyToCart = image => {
		if (!canAnimate()) return;
		const badge = document.querySelector('.cart-bar:not([hidden]) .cart-bar-summary')
			|| [...document.querySelectorAll('.nav-badge')].find(item => item.offsetParent !== null);
		if (!badge || !image) return;
		const from = image.getBoundingClientRect();
		const to = badge.getBoundingClientRect();
		const copy = image.cloneNode();
		copy.removeAttribute('class');
		copy.alt = '';
		copy.setAttribute('aria-hidden', 'true');
		Object.assign(copy.style, {
			borderRadius: '18px', height: `${from.height}px`, left: `${from.left}px`, objectFit: 'cover', pointerEvents: 'none',
			position: 'fixed', top: `${from.top}px`, viewTransitionName: 'none', width: `${from.width}px`, zIndex: '50'
		});
		document.body.appendChild(copy);
		const x = to.left + to.width / 2 - (from.left + from.width / 2);
		const y = to.top + to.height / 2 - (from.top + from.height / 2);
		const flight = copy.animate([
			{ transform: 'none', opacity: 1 },
			{ transform: `translate(${x * 0.55}px, ${y * 0.75}px) scale(0.4)`, opacity: 1, offset: 0.6 },
			{ transform: `translate(${x}px, ${y}px) scale(0.05)`, opacity: 0.4 }
		], { duration: 600, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' });
		flight.finished.catch(() => {}).finally(() => {
			copy.remove();
			badge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
		});
	};

	// På forsiden er menyen gjennomsiktig over toppbildet til man ruller.
	const topbar = document.querySelector('.topbar');
	if (topbar && document.querySelector('.store-hero')) {
		const syncTopbar = () => topbar.classList.toggle('is-over-hero', window.scrollY < 60);
		syncTopbar();
		window.addEventListener('scroll', syncTopbar, { passive: true });
	}

	const useImageFallback = image => {
		if (!(image instanceof HTMLImageElement) || !image.dataset.fallbackSrc || image.dataset.imageFallbackApplied === 'true') return;
		image.dataset.imageFallbackApplied = 'true';
		image.src = image.dataset.fallbackSrc;
	};

	document.addEventListener('error', event => useImageFallback(event.target), true);
	document.querySelectorAll('img[data-fallback-src]').forEach(image => {
		if (image.complete && image.naturalWidth === 0) useImageFallback(image);
	});

	document.querySelectorAll('.action-toast').forEach(toast => {
		const dismiss = () => toast.remove();
		toast.querySelector('.toast-close')?.addEventListener('click', dismiss);
		window.setTimeout(dismiss, 5000);
	});

	document.querySelectorAll('.detail-stepper').forEach(stepper => {
		const input = stepper.querySelector('input');
		const buttons = [...stepper.querySelectorAll('[data-step]')];
		const min = Number(input.min) || 1;
		const max = Number(input.max) || 10;
		const sync = () => {
			const value = Math.min(max, Math.max(min, Number.parseInt(input.value, 10) || min));
			input.value = value.toString();
			buttons.forEach(button => button.disabled = Number(button.dataset.step) < 0 ? value <= min : value >= max);
		};
		buttons.forEach(button => button.addEventListener('click', () => {
			input.value = ((Number.parseInt(input.value, 10) || min) + Number(button.dataset.step)).toString();
			sync();
		}));
		input.addEventListener('change', sync);
		sync();
	});

	const selectGalleryImage = thumbnail => {
		const gallery = thumbnail.closest('[data-product-gallery]');
		const mainImage = gallery?.querySelector('[data-gallery-main]');
		if (!gallery || !mainImage) return;

		delete mainImage.dataset.imageFallbackApplied;
		mainImage.src = thumbnail.dataset.galleryImage;
		mainImage.alt = thumbnail.dataset.galleryAlt || mainImage.alt;
		gallery.querySelectorAll('[data-gallery-thumbnail]').forEach(button => {
			button.setAttribute('aria-pressed', button === thumbnail ? 'true' : 'false');
		});
	};

	document.addEventListener('click', event => {
		const thumbnail = event.target.closest('[data-gallery-thumbnail]');
		if (thumbnail) selectGalleryImage(thumbnail);
	});

	document.addEventListener('keydown', event => {
		const thumbnail = event.target.closest('[data-gallery-thumbnail]');
		if (!thumbnail || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;

		const gallery = thumbnail.closest('[data-product-gallery]');
		if (!gallery) return;
		const thumbnails = [...gallery.querySelectorAll('[data-gallery-thumbnail]')];
		const currentIndex = thumbnails.indexOf(thumbnail);
		const direction = event.key === 'ArrowRight' ? 1 : -1;
		const nextIndex = (currentIndex + direction + thumbnails.length) % thumbnails.length;
		event.preventDefault();
		thumbnails[nextIndex].focus();
		selectGalleryImage(thumbnails[nextIndex]);
	});

	const cartBar = document.querySelector('.cart-bar');
	const updateCart = (result, message) => {
		document.querySelectorAll('.nav-badge').forEach(badge => badge.textContent = result.cartCount.toString());
		document.querySelector('.mobile-cart-link')?.setAttribute('aria-label', `Gå til handlekurven, ${result.summary.items} i kurven`);
		if (!cartBar) return;
		cartBar.querySelector('[data-cart-items]').textContent = result.summary.items;
		cartBar.querySelector('[data-cart-total]').textContent = result.summary.total;
		cartBar.querySelector('[data-cart-total-note]').textContent = result.summary.totalNote;
		cartBar.querySelector('[data-cart-shipping]').textContent = result.summary.shipping;
		cartBar.querySelector('[data-cart-progress]').style.width = `${result.summary.freeShippingPercent}%`;
		cartBar.hidden = result.cartCount === 0;
		document.querySelector('[data-cart-status]').textContent = `${message} ${result.summary.items}, ${result.summary.total}. ${result.summary.shipping}.`;
		window.dispatchEvent(new Event('cartchange'));
	};
	const setCardQuantity = (control, quantity) => {
		const quantityValue = control.querySelector('.quantity-value');
		const removeForm = control.querySelector('.remove-form');
		if (!quantityValue || !removeForm) return;
		quantityValue.textContent = quantity.toString();
		quantityValue.hidden = quantity === 0;
		removeForm.hidden = quantity === 0;
		control.classList.toggle('has-quantity', quantity > 0);
	};
	// Endringer i kurven sendes én om gangen, så to raske trykk ikke overskriver hverandre i sesjonen.
	let cartQueue = Promise.resolve();
	const enqueueCart = task => {
		const result = cartQueue.then(task);
		cartQueue = result.catch(() => {});
		return result;
	};
	const postCart = (url, form) => {
		const body = new FormData(form);
		return enqueueCart(async () => {
			const response = await fetch(url, { method: 'POST', body, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
			if (!response.ok) throw new Error('Cart update failed');
			return response.json();
		});
	};

	document.querySelectorAll('.cart-quantity-form').forEach(form => form.addEventListener('submit', async event => {
		event.preventDefault();
		const control = form.closest('.quantity-control');
		const submitButton = form.querySelector('button');
		const isRemove = form.classList.contains('remove-form');
		submitButton.disabled = true;

		try {
			const result = await postCart(form.action, form);
			setCardQuantity(control, result.quantity);
			updateCart(result, isRemove ? 'Fjernet fra kurven.' : 'Lagt i kurven.');
			if (!isRemove) flyToCart(form.closest('.product-card')?.querySelector('.product-image'));
		} catch {
			window.location.reload();
		} finally {
			submitButton.disabled = false;
		}
	}));

	document.querySelector('#detail-buy-form')?.addEventListener('submit', async event => {
		if (event.submitter?.classList.contains('buy-now')) return;
		event.preventDefault();
		const form = event.currentTarget;
		const button = form.querySelector('button[type="submit"]');
		button.disabled = true;
		try {
			updateCart(await postCart(form.action, form), 'Lagt i kurven.');
			flyToCart(document.querySelector('[data-gallery-main]'));
		} catch {
			window.location.reload();
		} finally {
			button.disabled = false;
		}
	});

	// Handlekurven glir inn fra siden. Innholdet er det samme som på /Cart, som også virker alene.
	const cartDrawer = document.querySelector('.cart-drawer');
	const drawerBody = cartDrawer?.querySelector('[data-drawer-body]');
	const isCartPage = () => document.querySelector('main .cart-layout, main .empty-cart') !== null;
	const loadCartPage = async (url, options) => {
		const response = await fetch(url, options);
		if (!response.ok) throw new Error('Cart could not be loaded');
		const page = new DOMParser().parseFromString(await response.text(), 'text/html');
		page.querySelectorAll('.action-toast').forEach(toast => toast.remove());
		return page;
	};
	const fillDrawer = page => {
		drawerBody.replaceChildren(...page.querySelectorAll('main .alert-danger, main .free-shipping-progress, main .cart-layout, main .empty-cart'));
		drawerBody.removeAttribute('aria-busy');
	};
	// Holder kurvlinjen, tallet i menyen og varekortene i takt med det som ble endret i handlekurven.
	const syncWithCartPage = (page, quantities) => {
		const count = page.querySelector('.nav-badge').textContent;
		document.querySelectorAll('.nav-badge').forEach(badge => badge.textContent = count);
		const source = page.querySelector('.cart-bar');
		if (cartBar && source) {
			['items', 'total', 'total-note', 'shipping'].forEach(name =>
				cartBar.querySelector(`[data-cart-${name}]`).textContent = source.querySelector(`[data-cart-${name}]`).textContent);
			cartBar.querySelector('[data-cart-progress]').style.width = source.querySelector('[data-cart-progress]').style.width;
			cartBar.hidden = isCartPage() || Number(count) === 0;
			document.querySelector('[data-cart-status]').textContent = `Kurven er oppdatert. ${source.querySelector('[data-cart-items]').textContent}, ${source.querySelector('[data-cart-total]').textContent}.`;
		}
		document.querySelectorAll('#collection .quantity-control').forEach(control =>
			setCardQuantity(control, quantities.get(control.querySelector('[name="productId"]').value) || 0));
		window.dispatchEvent(new Event('cartchange'));
	};
	const readQuantities = page => new Map([...page.querySelectorAll('.cart-item')].map(item =>
		[item.querySelector('[name="productId"]').value, Number(item.querySelector('.quantity-stepper > span').textContent)]));

	const openDrawer = async href => {
		drawerBody.setAttribute('aria-busy', 'true');
		cartDrawer.showModal();
		try {
			fillDrawer(await loadCartPage(href));
		} catch {
			window.location.assign(href);
		}
	};
	const closeDrawer = (drawer = cartDrawer) => {
		if (!drawer?.open) return;
		if (!canAnimate()) {
			drawer.close();
			return;
		}
		drawer.classList.add('is-closing');
		window.setTimeout(() => {
			drawer.classList.remove('is-closing');
			drawer.close();
		}, 240);
	};
	document.addEventListener('click', event => {
		// Trykk på bakgrunnen eller krysset lukker panelet det gjelder, handlekurv eller innlogging.
		const drawer = event.target.matches?.('.cart-drawer, .login-drawer') ? event.target : event.target.closest('[data-close-drawer]')?.closest('dialog');
		if (drawer) {
			closeDrawer(drawer);
			return;
		}
		const link = event.target.closest('a[href="/Cart"]');
		if (!link || !cartDrawer?.showModal || isCartPage() || event.ctrlKey || event.metaKey || event.shiftKey) return;
		event.preventDefault();
		openDrawer(link.href);
	});

	// Innloggingen glir inn fra siden, så kunden blir værende der hen var. /Account/Login virker fortsatt alene.
	const loginDrawer = document.querySelector('.login-drawer');
	const loginBody = loginDrawer?.querySelector('[data-login-body]');
	const isLoginUrl = url => url.origin === window.location.origin && url.pathname.toLowerCase() === '/account/login';
	const fillLogin = page => {
		const copy = page.querySelector('main .info-hero-copy');
		const card = copy?.querySelector('.login-card');
		if (!card) throw new Error('Login could not be loaded');
		loginDrawer.querySelector('h2').textContent = copy.querySelector('h1')?.textContent.trim() || 'Logg inn';
		loginBody.replaceChildren(...[copy.querySelector('.info-lead'), card].filter(Boolean));
		loginBody.removeAttribute('aria-busy');
		loginBody.querySelector('[autofocus], input:not([type="hidden"])')?.focus({ preventScroll: true });
		loginBody.scrollIntoView({ block: 'nearest' });
	};
	// Innloggingen har en grense for antall forespørsler, så e-poststeget hentes bare én gang og gjenbrukes.
	const loadLogin = async (url, options) => {
		loginBody.setAttribute('aria-busy', 'true');
		const response = await fetch(url, options);
		if (response.redirected && !isLoginUrl(new URL(response.url))) {
			window.location.assign(response.url);
			return;
		}
		if (!response.ok) throw new Error('Login could not be loaded');
		fillLogin(new DOMParser().parseFromString(await response.text(), 'text/html'));
	};
	document.addEventListener('click', async event => {
		const link = event.target.closest('a[href]');
		if (!link || !loginDrawer?.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const url = new URL(link.href, window.location.href);
		if (!isLoginUrl(url) || document.querySelector('main .login-card')) return;
		event.preventDefault();
		const fromMenu = !link.closest('.login-drawer');
		if (fromMenu && !url.searchParams.has('returnUrl')) url.searchParams.set('returnUrl', window.location.pathname + window.location.search);
		if (!loginDrawer.open) loginDrawer.showModal();
		if (fromMenu && loginBody.querySelector('form[action*="SendCode"] input[type="email"]')) {
			loginBody.querySelector('input[type="email"]').focus();
			return;
		}
		try {
			await loadLogin(url);
		} catch {
			window.location.assign(url);
		}
	});
	document.addEventListener('submit', async event => {
		const form = event.target;
		if (!form.closest?.('.login-drawer')) return;
		event.preventDefault();
		form.querySelector('button')?.setAttribute('disabled', '');
		try {
			await loadLogin(form.action, { method: 'POST', body: new FormData(form) });
		} catch {
			form.submit();
		}
	});

	const cartCatalogStorageKey = 'nordly:cart-catalog';
	const saveCartCatalogState = root => {
		const catalog = root?.querySelector('[data-cart-catalog]');
		if (!catalog) return;
		const state = {
			open: !catalog.hidden,
			search: catalog.querySelector('[data-cart-catalog-search]')?.value || '',
			category: catalog.querySelector('[data-cart-catalog-category]')?.value || 'all'
		};
		try {
			if (!state.open && !state.search && state.category === 'all') sessionStorage.removeItem(cartCatalogStorageKey);
			else sessionStorage.setItem(cartCatalogStorageKey, JSON.stringify(state));
		} catch { /* Storage may be disabled by the browser. */ }
	};
	const restoreCartCatalogState = root => {
		const catalog = root?.querySelector('[data-cart-catalog]');
		const suggestions = root?.querySelector('[data-cart-suggestions]');
		if (!catalog || !suggestions) return;
		try {
			const saved = JSON.parse(sessionStorage.getItem(cartCatalogStorageKey) || 'null');
			if (!saved || typeof saved !== 'object') return;
			const search = catalog.querySelector('[data-cart-catalog-search]');
			const category = catalog.querySelector('[data-cart-catalog-category]');
			const categories = new Set(['all', ...[...(category?.options || [])].map(option => option.value)]);
			if (search && typeof saved.search === 'string') search.value = saved.search;
			if (category) category.value = categories.has(saved.category) ? saved.category : 'all';
			catalog.hidden = saved.open !== true;
			suggestions.hidden = saved.open === true;
			root.querySelector('[data-show-cart-catalog]')?.setAttribute('aria-expanded', String(saved.open === true));
			updateCartCatalog(root);
		} catch { /* Ignore malformed or unavailable session storage. */ }
	};

	const updateCartCatalog = root => {
        const catalog = root?.querySelector('[data-cart-catalog]');
        if (!catalog) return;
        const search = catalog.querySelector('[data-cart-catalog-search]');
        const category = catalog.querySelector('[data-cart-catalog-category]');
        const term = (search?.value || '').trim().toLocaleLowerCase('no');
        const selectedCategory = category?.value || 'all';
        const items = [...catalog.querySelectorAll('[data-cart-catalog-item]')];
        let visible = 0;

        items.forEach(item => {
            const matches = (!term || item.dataset.search.includes(term))
                && (selectedCategory === 'all' || item.dataset.category === selectedCategory);
            item.hidden = !matches;
            if (matches) visible += 1;
        });

        const count = catalog.querySelector('[data-cart-catalog-count]');
        const empty = catalog.querySelector('[data-cart-catalog-empty]');
        if (count) count.textContent = visible === 1 ? '1 produkt' : `${visible} produkter`;
        if (empty) empty.hidden = visible !== 0;
    };

    document.addEventListener('click', event => {
        const openButton = event.target.closest('[data-show-cart-catalog]');
        const backButton = event.target.closest('[data-show-cart-suggestions]');
        const root = event.target.closest('.cart-addons');
        if (!root) return;

        const suggestions = root.querySelector('[data-cart-suggestions]');
        const catalog = root.querySelector('[data-cart-catalog]');
        if (openButton && catalog && suggestions) {
            suggestions.hidden = true;
            catalog.hidden = false;
            openButton.setAttribute('aria-expanded', 'true');
            updateCartCatalog(root);
            saveCartCatalogState(root);
            catalog.querySelector('[data-cart-catalog-search]')?.focus({ preventScroll: true });
        } else if (backButton && catalog && suggestions) {
            catalog.hidden = true;
            suggestions.hidden = false;
            root.querySelector('[data-show-cart-catalog]')?.setAttribute('aria-expanded', 'false');
            root.querySelector('[data-show-cart-catalog]')?.focus({ preventScroll: true });
            saveCartCatalogState(root);
        }
    });

    document.addEventListener('input', event => {
        if (event.target.matches('[data-cart-catalog-search]')) {
            const root = event.target.closest('.cart-addons');
            updateCartCatalog(root);
            saveCartCatalogState(root);
        }
    });
    document.addEventListener('change', event => {
        if (event.target.matches('[data-cart-catalog-category]')) {
            const root = event.target.closest('.cart-addons');
            updateCartCatalog(root);
            saveCartCatalogState(root);
        }
    });

    document.querySelectorAll('.cart-addons').forEach(restoreCartCatalogState);
    const cartCatalogObserver = new MutationObserver(mutations => mutations.forEach(mutation => mutation.addedNodes.forEach(node => {
        if (!(node instanceof Element)) return;
        if (node.matches('.cart-addons')) restoreCartCatalogState(node);
        node.querySelectorAll?.('.cart-addons').forEach(restoreCartCatalogState);
    })));
    cartCatalogObserver.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('submit', async event => {
		const form = event.target;
		if (form.matches('.cart-suggestion-form')) {
			event.preventDefault();
			const inDrawer = form.closest('.cart-drawer') !== null;
            const catalogState = form.closest('[data-cart-catalog]') ? {
                search: form.closest('[data-cart-catalog]').querySelector('[data-cart-catalog-search]')?.value || '',
                category: form.closest('[data-cart-catalog]').querySelector('[data-cart-catalog-category]')?.value || 'all'
            } : null;
			try {
				const body = new FormData(form);
				const page = await enqueueCart(() => loadCartPage(form.action, { method: 'POST', body }));
				const quantities = readQuantities(page);
				if (inDrawer) fillDrawer(page);
				else document.querySelector('main').replaceWith(page.querySelector('main'));
                if (catalogState) {
                    const root = (inDrawer ? drawerBody : document.querySelector('main'))?.querySelector('.cart-addons');
                    const suggestions = root?.querySelector('[data-cart-suggestions]');
                    const catalog = root?.querySelector('[data-cart-catalog]');
                    if (suggestions && catalog) {
                        suggestions.hidden = true;
                        catalog.hidden = false;
                        const search = catalog.querySelector('[data-cart-catalog-search]');
                        const category = catalog.querySelector('[data-cart-catalog-category]');
                        if (search) search.value = catalogState.search;
                        if (category) category.value = catalogState.category;
                        updateCartCatalog(root);
                    }
                }
				syncWithCartPage(page, quantities);
			} catch {
				window.location.reload();
			}
			return;
		}
		if (!form.closest('.cart-item')) return;
		event.preventDefault();
		const inDrawer = form.closest('.cart-drawer') !== null;
		const label = event.submitter?.getAttribute('aria-label');
		const index = [...document.querySelectorAll('.cart-item')].indexOf(form.closest('.cart-item'));
		const progress = document.querySelector('.free-shipping-fill')?.style.width;
		try {
			const body = new FormData(form);
			const page = await enqueueCart(() => loadCartPage(form.action, { method: 'POST', body }));
			const quantities = readQuantities(page);
			if (inDrawer) fillDrawer(page);
			else document.querySelector('main').replaceWith(page.querySelector('main'));
			syncWithCartPage(page, quantities);
			const fill = document.querySelector('.free-shipping-fill');
			if (fill && progress && canAnimate()) fill.animate([{ width: progress }, { width: fill.style.width }], { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
			const root = inDrawer ? drawerBody : document.querySelector('main');
			const item = root.querySelectorAll('.cart-item')[index];
			(label && item?.querySelector(`[aria-label="${label}"]`) || root.querySelector('.primary-btn, .text-link'))?.focus({ preventScroll: true });
		} catch {
			window.location.reload();
		}
	});

	// Søk i menyen setter markøren rett i feltet.
	const focusSearch = () => {
		if (window.location.hash === '#product-search') document.querySelector('#product-search')?.focus();
	};
	document.querySelector('.mobile-search-link')?.addEventListener('click', event => {
		const input = document.querySelector('#product-search');
		if (!input) return;
		event.preventDefault();
		input.focus();
	});
	focusSearch();

	const detailBuyForm = document.querySelector('#detail-buy-form');
	const stickyAction = document.querySelector('[data-sticky-action]');
	const siteFooter = document.querySelector('.site-footer');
	if (detailBuyForm && stickyAction) {
		let hasPassedBuyForm = false;
		const defaultStickyBottom = Number.parseFloat(getComputedStyle(stickyAction).bottom) || 16;
		const updateStickyAction = () => {
			const bounds = detailBuyForm.getBoundingClientRect();
			const footerBounds = siteFooter?.getBoundingClientRect();
			const stickyButton = stickyAction.querySelector('button');
			const stickyHeight = stickyButton?.offsetHeight || 52;
			const stickyTop = window.innerHeight - defaultStickyBottom - stickyHeight;
			if (bounds.bottom <= 0) hasPassedBuyForm = true;
			else if (bounds.top >= window.innerHeight) hasPassedBuyForm = false;
			const footerVisible = footerBounds && footerBounds.top < window.innerHeight && footerBounds.bottom > 0;
			const footerOverlapsAction = footerVisible && footerBounds.top < stickyTop;
			if (footerOverlapsAction) {
				stickyAction.style.bottom = `${window.innerHeight - footerBounds.top + 12}px`;
			} else {
				stickyAction.style.removeProperty('bottom');
			}
			const footerTooClose = footerVisible && footerBounds.top < stickyHeight + 32;
			stickyAction.hidden = (cartBar && !cartBar.hidden) || !hasPassedBuyForm || bounds.bottom > 0 || footerTooClose;
		};
		updateStickyAction();
		window.addEventListener('scroll', updateStickyAction, { passive: true });
		window.addEventListener('resize', updateStickyAction);
		window.addEventListener('cartchange', updateStickyAction);

		if ('IntersectionObserver' in window) {
			const buyFormObserver = new IntersectionObserver(updateStickyAction, { threshold: 0.1 });
			buyFormObserver.observe(detailBuyForm);
		}

		stickyAction.querySelector('button')?.addEventListener('click', () => detailBuyForm.requestSubmit(detailBuyForm.querySelector('.buy-now')));
	}

	const cards = [...document.querySelectorAll('#collection .product-card')];
	const originalCardOrder = new Map(cards.map((card, index) => [card, index]));
	const catalogHeader = document.querySelector('#new-arrivals');
	const catalogTitle = catalogHeader?.querySelector('h2');
	const catalogCount = document.querySelector('.catalog-count');
	const productGrid = document.querySelector('#collection');
	const sortSelect = document.querySelector('#product-sort');
	const filterTitles = { all: 'Alle produkter', new: 'Nyheter', sale: 'Tilbud' };
	const tabs = [...document.querySelectorAll('.category-tab')];
	const filterTabs = [...document.querySelectorAll('.filter-tab')];
	const productFilterLinks = [...document.querySelectorAll('[data-product-filter]')];
	const search = document.querySelector('#product-search');
	const searchWrapper = document.querySelector('#catalog-search');
	const suggestionPanel = document.querySelector('#product-suggestion-panel');
	const emptyState = document.querySelector('.no-results');
	const suggestionList = document.querySelector('#product-suggestions');
	const showAllButton = document.querySelector('#product-suggestion-all');
	const resetCatalogButton = document.querySelector('.reset-catalog');
	let activeSuggestionIndex = -1;
	let selectedCategory = 'all';
	let selectedFilter = 'all';
	let searchHistoryTimer;
	if (!cards.length) return;
	const validCategories = new Set(tabs.map(tab => tab.dataset.category).filter(Boolean));
	const validFilters = new Set(['all', 'new', 'sale']);
	const categoryFromUrl = value => validCategories.has(value) ? value : 'all';
	const filterFromUrl = value => validFilters.has(value) ? value : 'all';
	const validSorts = new Set(['default', 'price-ascending', 'price-descending']);
	const sortFromUrl = value => validSorts.has(value) ? value : 'default';

	const readUrlState = () => {
		const params = new URLSearchParams(window.location.search);
		let category = categoryFromUrl(params.get('category'));
		let filter = filterFromUrl(params.get('filter'));
		const term = params.get('q') || '';
		const sort = sortFromUrl(params.get('sort'));
		if (!params.has('filter') && !params.has('category') && !params.has('q')) {
			if (window.location.hash === '#new-arrivals') filter = 'new';
			if (window.location.hash === '#offers') filter = 'sale';
		}
		return { category, filter, term, sort };
	};

	const updateUrl = (method = 'pushState') => {
		const url = new URL(window.location.href);
		if (selectedCategory === 'all') url.searchParams.delete('category');
		else url.searchParams.set('category', selectedCategory);
		if (selectedFilter === 'all') url.searchParams.delete('filter');
		else url.searchParams.set('filter', selectedFilter);
		const term = (search?.value || '').trim();
		if (term) url.searchParams.set('q', term);
		else url.searchParams.delete('q');
		if (sortSelect?.value && sortSelect.value !== 'default') url.searchParams.set('sort', sortSelect.value);
		else url.searchParams.delete('sort');
		if (url.href !== window.location.href) window.history[method]({}, '', url);
	};

	const setPressed = (button, selected) => {
		button.classList.toggle('active', selected);
		button.setAttribute('aria-pressed', String(selected));
		// Alle har ikke kryss. De andre forteller at et nytt trykk fjerner filteret.
		if (button.querySelector('.tab-clear')) {
			if (selected) button.title = `Fjern filteret ${button.textContent.replace('×', '').trim()}`;
			else button.removeAttribute('title');
		}
	};
	const syncCategoryButtons = () => {
		tabs.forEach(tab => setPressed(tab, selectedFilter === 'all' && tab.dataset.category === selectedCategory));
		filterTabs.forEach(tab => setPressed(tab, tab.dataset.productFilter === selectedFilter));
	};

	const restoreUrlState = () => {
		const state = readUrlState();
		selectedCategory = state.category;
		selectedFilter = selectedCategory === 'all' ? state.filter : 'all';
		if (search) search.value = state.term;
		if (sortSelect) sortSelect.value = state.sort;
		syncCategoryButtons();
		closeSuggestions();
		updateProducts();
		updateUrl('replaceState');
	};

	const getMatchingCards = () => {
		const term = (search?.value || '').trim().toLowerCase();
		return cards.filter(card => {
			const matchesCategory = selectedCategory === 'all' || card.dataset.category === selectedCategory;
			const matchesFilter = selectedFilter === 'all'
				|| (selectedFilter === 'new' && card.dataset.badge === 'Ny')
				|| (selectedFilter === 'sale' && card.dataset.sale === 'true');
			const matchesSearch = !term || (card.dataset.search || '').toLowerCase().includes(term);
			return matchesCategory && matchesFilter && matchesSearch;
		});
	};

	const closeSuggestions = () => {
		if (suggestionPanel) suggestionPanel.hidden = true;
		if (suggestionList) suggestionList.replaceChildren();
		if (showAllButton) showAllButton.hidden = true;
		search?.setAttribute('aria-expanded', 'false');
		search?.removeAttribute('aria-activedescendant');
		activeSuggestionIndex = -1;
	};

	const setActiveSuggestion = index => {
		if (!suggestionList || !search) return;
		const options = [...suggestionList.querySelectorAll('[role="option"]')];
		activeSuggestionIndex = index;
		options.forEach((option, optionIndex) => option.setAttribute('aria-selected', optionIndex === index ? 'true' : 'false'));
		const activeOption = options[index];
		if (activeOption) search.setAttribute('aria-activedescendant', activeOption.id);
		else search.removeAttribute('aria-activedescendant');
	};

	const showSuggestions = () => {
		if (!search || !suggestionList || !suggestionPanel || !showAllButton) return;
		const term = search.value.trim();
		if (!term) {
			closeSuggestions();
			return;
		}

		const suggestions = getMatchingCards().slice(0, 5);
		suggestionList.replaceChildren();
		activeSuggestionIndex = -1;
		search.removeAttribute('aria-activedescendant');
		suggestions.forEach((card, index) => {
			const option = document.createElement('li');
			option.className = 'product-suggestion';
			option.id = `product-suggestion-${index}`;
			option.role = 'option';
			option.tabIndex = -1;
			option.setAttribute('aria-selected', 'false');
			option.dataset.href = card.querySelector('.product-image-wrap a')?.href || card.querySelector('h3 a')?.href || '#collection';
			const title = document.createElement('strong');
			title.textContent = card.querySelector('h3')?.textContent.trim() || '';
			const detail = document.createElement('span');
			detail.textContent = `${card.dataset.category} · ${card.querySelector('.price-stack strong')?.textContent.replace('Nåpris', '').trim() || ''}`;
			option.setAttribute('aria-label', `${title.textContent}, ${detail.textContent}`);
			option.append(title, detail);
			option.addEventListener('pointermove', () => setActiveSuggestion(index));
			option.addEventListener('click', () => {
				const href = option.dataset.href;
				closeSuggestions();
				if (href) window.location.assign(href);
			});
			suggestionList.appendChild(option);
		});

		showAllButton.textContent = suggestions.length
			? `Vis alle ${getMatchingCards().length} søketreff`
			: 'Ingen forslag – vis resultatene nedenfor';
		showAllButton.hidden = false;
		suggestionPanel.hidden = false;
		search.setAttribute('aria-expanded', 'true');
	};

	showAllButton?.addEventListener('click', () => {
		closeSuggestions();
		catalogHeader?.scrollIntoView({ behavior: 'smooth' });
		productGrid?.focus({ preventScroll: true });
	});
	suggestionPanel?.addEventListener('keydown', event => {
		if (event.key !== 'Escape') return;
		event.preventDefault();
		closeSuggestions();
		search?.focus({ preventScroll: true });
	});
	searchWrapper?.addEventListener('focusout', event => {
		if (!searchWrapper.contains(event.relatedTarget)) closeSuggestions();
	});

	// Kortene glir til sin nye plass når utvalget endres. Selve endringen skjer med en gang.
	const measureCards = () => new Map(cards.filter(card => !card.hidden).map(card => [card, card.getBoundingClientRect()]));
	const animateCards = before => {
		cards.forEach(card => card.getAnimations().forEach(animation => animation.cancel()));
		cards.filter(card => !card.hidden).forEach(card => {
			const to = card.getBoundingClientRect();
			if (to.top > window.innerHeight || to.bottom < 0) return;
			const from = before.get(card);
			if (!from || Math.abs(from.width - to.width) > 1) {
				card.animate([{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
			} else if (from.left !== to.left || from.top !== to.top) {
				card.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
			}
		});
	};
	let catalogReady = false;

	const updateProducts = () => {
		const before = catalogReady && canAnimate() ? measureCards() : null;
		catalogReady = true;
		const term = (search?.value || '').trim().toLowerCase();
		const sortOrder = sortSelect?.value || 'default';
		const matchingCards = getMatchingCards();
		const matchingSet = new Set(matchingCards);
		const visible = matchingCards.length;

		cards.forEach(card => {
			card.hidden = !matchingSet.has(card);
		});

		if (productGrid) {
			const sortedCards = [...cards].sort((first, second) => {
				if (sortOrder === 'default') return originalCardOrder.get(first) - originalCardOrder.get(second);
				const direction = sortOrder === 'price-ascending' ? 1 : -1;
				return direction * (Number(first.dataset.price) - Number(second.dataset.price));
			});
			sortedCards.forEach(card => productGrid.appendChild(card));
		}

		if (emptyState) emptyState.hidden = visible !== 0;
		if (catalogTitle) catalogTitle.textContent = selectedCategory !== 'all' ? selectedCategory : filterTitles[selectedFilter] || filterTitles.all;
		if (catalogCount) catalogCount.textContent = `${visible} ${visible === 1 ? 'vare' : 'varer'}`;
		if (before) animateCards(before);
	};

	const selectCategory = category => {
		selectedFilter = 'all';
		selectedCategory = category || 'all';
		syncCategoryButtons();
		updateProducts();
		closeSuggestions();
		updateUrl();
	};

	// Trykk på en valgt kategori (krysset) går tilbake til Alle, så kunden slipper å lete etter Alle-knappen.
	tabs.forEach(tab => tab.addEventListener('click', () => {
		const category = tab.dataset.category || 'all';
		selectCategory(tab.classList.contains('active') ? 'all' : category);
	}));

	document.querySelectorAll('[data-category-link]').forEach(link => link.addEventListener('click', event => {
		const tab = tabs.find(item => item.dataset.category === link.dataset.categoryLink);
		if (!tab || event.ctrlKey || event.metaKey || event.shiftKey) return;
		event.preventDefault();
		if (search) search.value = '';
		selectCategory(tab.dataset.category);
		catalogHeader?.scrollIntoView({ behavior: canAnimate() ? 'smooth' : 'auto' });
	}));

	search?.addEventListener('input', updateProducts);
	search?.addEventListener('input', showSuggestions);
	search?.addEventListener('input', () => {
		window.clearTimeout(searchHistoryTimer);
		searchHistoryTimer = window.setTimeout(() => updateUrl(), 350);
	});
	search?.addEventListener('focus', showSuggestions);
	search?.addEventListener('keydown', event => {
		if (suggestionPanel?.hidden) {
			if (event.key === 'Escape') closeSuggestions();
			return;
		}

		const options = [...suggestionList.querySelectorAll('[role="option"]')];
		if (event.key === 'ArrowDown' && options.length) {
			event.preventDefault();
			activeSuggestionIndex = (activeSuggestionIndex + 1) % options.length;
		} else if (event.key === 'ArrowUp' && options.length) {
			event.preventDefault();
			activeSuggestionIndex = activeSuggestionIndex <= 0 ? options.length - 1 : activeSuggestionIndex - 1;
		} else if (event.key === 'Enter' && activeSuggestionIndex >= 0) {
			event.preventDefault();
			const activeOption = options[activeSuggestionIndex];
			if (activeOption?.dataset.href) window.location.assign(activeOption.dataset.href);
			return;
		} else if (event.key === 'Escape') {
			event.preventDefault();
			closeSuggestions();
			return;
		} else {
			return;
		}

		setActiveSuggestion(activeSuggestionIndex);
		options[activeSuggestionIndex]?.scrollIntoView({ block: 'nearest' });
	});
	document.addEventListener('click', event => {
		if (!event.target.closest('.search-field-wrap')) closeSuggestions();
	});
	resetCatalogButton?.addEventListener('click', () => {
		search.value = '';
		sortSelect.value = 'default';
		selectedCategory = 'all';
		selectedFilter = 'all';
		syncCategoryButtons();
		closeSuggestions();
		updateProducts();
		updateUrl();
		catalogHeader?.scrollIntoView({ behavior: 'smooth' });
		search.focus({ preventScroll: true });
	});
	sortSelect?.addEventListener('change', () => {
		updateProducts();
		updateUrl();
	});

	const applyProductFilter = filter => {
		selectedFilter = filter || 'all';
		selectedCategory = 'all';
		syncCategoryButtons();
		updateProducts();
		closeSuggestions();
		updateUrl();
	};

	productFilterLinks.forEach(link => link.addEventListener('click', event => {
		event.preventDefault();
		const isTab = link.classList.contains('filter-tab');
		if (!isTab) catalogHeader?.scrollIntoView({ behavior: 'smooth' });
		// Samme som for kategoriene: et nytt trykk på valgt Nyheter eller Tilbud fjerner filteret.
		applyProductFilter(isTab && link.classList.contains('active') ? 'all' : link.dataset.productFilter);
	}));

	restoreUrlState();
	window.addEventListener('popstate', restoreUrlState);
	if (window.location.hash === '#new-arrivals' || window.location.hash === '#offers')
		catalogHeader?.scrollIntoView();
})();
