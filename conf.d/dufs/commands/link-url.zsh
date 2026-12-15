url_encode() {
	setopt local_options no_multibyte
	local char
	for char in "${(@s::)1}"; do
		[[ $char == [A-Za-z0-9._~-] ]] || printf -v char '%%%02X' "'$char"
		print -rn -- $char
	done
}

link_url() {
	local url=https://share.$PORTLESS_TLD/${1:h:t}
	[[ ${1:t} != index.html ]] && url+=/$(url_encode ${1:t})
	[[ -d $1 ]] && url+=/
	print -r -- $url
}
