mkdir -p /tmp/son
while IFS='|' read ad kalip t; do f=$(ls /mnt/user-data/uploads/*$kalip*.glb | head -1); python3 -I /tmp/gt/doku.py "$f" /tmp/ham0/$ad.glb /tmp/son/$ad.glb $([[ $ad =~ ^(lioness|mastiff)$ ]] && echo 9 || echo 5); done < /tmp/gt/liste.txt
echo bitti
