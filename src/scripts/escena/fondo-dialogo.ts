export function cerrarConFondo(dialogo: HTMLDialogElement) {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    dialogo.addEventListener('click', (e) => {
        if (e.target !== dialogo) return;
        const r = dialogo.getBoundingClientRect();
        const dentro = r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
        if (!dentro) dialogo.close();
    });
}
