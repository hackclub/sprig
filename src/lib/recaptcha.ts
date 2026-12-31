export const recaptchaKeyId = '6LdopcUkAAAAADUyrxhp32xJ1PAh9pS9mmX00UPE'

/** Browser-only captcha execution. Server assessment lives in recaptcha-server.ts. */
export const executeCaptcha = (action: string): Promise<string> => new Promise((resolve, reject) => {
	grecaptcha.enterprise.ready(() => {
		grecaptcha.enterprise.execute(recaptchaKeyId, { action }).then(resolve, reject)
	})
})
