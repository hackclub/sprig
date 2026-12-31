export interface SyntaxColors {
	keyword: string
	control: string
	string: string
	regexp: string
	number: string
	comment: string
	function: string
	variable: string
	type: string
	invalid: string
}

// The colors of VS Code's Light Modern and Dark Modern themes
export const lightColors: SyntaxColors = {
	keyword: '#0000ff', control: '#af00db', string: '#a31515', regexp: '#811f3f', number: '#098658',
	comment: '#008000', function: '#795e26', variable: '#001080', type: '#267f99', invalid: '#cd3131'
}
export const darkColors: SyntaxColors = {
	keyword: '#569cd6', control: '#c586c0', string: '#ce9178', regexp: '#d16969', number: '#b5cea8',
	comment: '#6a9955', function: '#dcdcaa', variable: '#9cdcfe', type: '#4ec9b0', invalid: '#f44747'
}
