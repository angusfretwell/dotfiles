link_url() {
	local url=https://share.wbox.dev/${1:h:t}
	[[ ${1:t} == index.html ]] || url+=/$(jq -rn --arg name ${1:t} '$name | @uri')
	[[ ! -d $1 ]] || url+=/
	print -r -- $url
}
