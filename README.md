# The-Freddie-Site

After buying this domain in November 2025 with a [Summer of Making](https://summer.hackclub.com) Grant I've made many websites with it. 

This is Version *Four*, submitted to [Expediton](https://expediton.hackclub.com/)!

![](https://hackatime.hackclub.com/api/v1/badge/U078VN0UU2K/project/expediton-freddie-site)

![you can see i was writing this very readme while the screenshot was being taken](static/assets/readme.png)

## Running locally

The site uses [Flask](https://flask.palletsprojects.com/).

```
git clone https://github.com/hippogriff101/The-Freddie-Site
cd The-Freddie-Site

pip install -r requirements.txt
python app.py
```

Pages live in `templates/` (they all extend `base.html`), and CSS, JS and images live in `static/`.

Make sure `HACKATIME_API_KEY` is stored in the `.env` if you want stats on `/now`

Add `BIRTHDAY` (an ISO date/time such as `2010-01-01T08:30:00+00:00`) to the `.env` to show the live age counter on `/now`. Without it the counter is hidden.

## Credits

Font - [Jersey 10 Regular ](static/assets/font/OFL.txt)

Inspo - [Zaid](https://github.com/zaid45645) & [brny](https://github.com/angrypig555/)

Icons - https://icons.hackclub.com/

### AI Transparency

As documened on Macondo and commented to `script.js`, I don't really know JavaScript and used AI to help add in most of the js doc. I just wanted that to be here and clear. 

To port the site over to Flask I also used Claude to speed up the process instead of manaully adding it to each file.

I have also used Claude for things such as Hackatime intergration and helping with tasks, please deduct fairly in regards to Expedition's AI policy.

### License

MIT License

Copyright (c) 2026 Freddie

_Read more [here](/LICENSE)!_