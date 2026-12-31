/** Prevent game code in this realm from replacing or capturing the runner's port. */
export const freezeMessagePort = (port: MessagePort, prototype: object = MessagePort.prototype): void => {
	Object.freeze(prototype)
	Object.freeze(port)
}
