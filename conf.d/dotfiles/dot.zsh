dot() {
	if ((! $#)); then
		cd ~/.dotfiles
		return
	fi

	local -a names=(${(f)"$(mise -C ~ tasks ls -g --name-only)"})
	if ((${names[(Ie)dot:$1]})); then
		mise -q -C ~ run --raw dot:$1 "${@:2}"
		return
	fi

	local group=
	if [[ $1 != (help|-h|--help) ]]; then
		group=$1:
		if [[ -z ${(M)names:#dot:$group*} ]]; then
			print -u2 -r -- "dot: unknown command: $1 (run dot help)"
			return 1
		fi
	fi

	print -r -- "Usage: dot ${group:-[<command>]}${group:+<command>} [<args>]"
	print
	mise -C ~ tasks ls -g --json |
		jq -r --arg prefix dot:$group '.[] | select(.name | startswith($prefix)) | "  \(.name[4:])\t\(.description)"' |
		column -t -s $'\t'
}

_dot() {
	local entry
	local -i i width
	local -a parts values descriptions display
	local line="mise -C $HOME run dot:${(j: :)words[2,CURRENT]}"
	for entry in ${(f)"$(mise __complete_word__ --shell zsh --line $line 2>/dev/null)"}; do
		[[ $entry == $'\001'* ]] && continue
		parts=("${(@ps:\t:)entry}")
		((CURRENT == 2)) && parts[1]=${parts[1]#dot:}
		values+=("${parts[1]}")
		descriptions+=("${parts[2]}")
		((${#parts[1]} > width)) && width=${#parts[1]}
	done
	for ((i = 1; i <= ${#values}; i++)); do
		display+=("${(r:width:)values[i]}${descriptions[i]:+  -- ${descriptions[i]}}")
	done
	if ((${#values})); then
		compadd -l -d display -a values
	elif ((CURRENT > 2)); then
		_files
	fi
}

compdef _dot dot
