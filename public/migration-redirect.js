(() => {
	const element = document.getElementById('migration-data')
	if (!element) return
	try {
		const { puzzleLab, redirect } = JSON.parse(element.textContent || '{}')
		if (typeof puzzleLab === 'string') sessionStorage.setItem('migratedPuzzleLab', puzzleLab)
		const target = new URL(typeof redirect === 'string' ? redirect : '/migrate', window.location.origin)
		if (target.origin !== window.location.origin || (target.protocol !== 'https:' && target.protocol !== 'http:')) throw new Error('Unsafe redirect')
		window.location.replace(target.pathname + target.search + target.hash)
	} catch {
		window.location.replace('/migrate')
	}
})()
