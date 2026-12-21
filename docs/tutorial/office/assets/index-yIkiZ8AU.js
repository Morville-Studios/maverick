(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function e({canvas:e,key:t,settings:n,onChange:r,mount:i=document.body}){let a={filter:`pixelated`,brightness:100,scale:1,shadows:!0},o=`maverick.graphics.`+t,s={filter:[`pixelated`,`auto`],brightness:[85,100,115],scale:[.65,.8,1],shadows:[!0,!1]},c={filter:`Pixel filtering`,brightness:`Brightness`,scale:`Render scale`,shadows:`Shadows`},l={...a};try{let e=JSON.parse(localStorage.getItem(o));for(let t of n)s[t].includes(e?.[t])&&(l[t]=e[t])}catch{}let u=document.createElement(`dialog`),d=document.createElement(`button`);d.type=`button`,d.textContent=`Graphics`,d.style.cssText=`position:fixed;right:12px;bottom:8px;z-index:10;background:#122936;color:white;border:1px solid #89b4b9;border-radius:8px;padding:7px;cursor:pointer`,u.style.cssText=`background:#122936;color:#fff;border:1px solid #89b4b9;padding:24px;border-radius:16px;font:16px system-ui`,u.setAttribute(`aria-label`,`Graphics settings`);let f=new Map;function p(){n.includes(`filter`)&&(e.style.imageRendering=l.filter),e.style.filter=l.brightness===100?``:`brightness(`+l.brightness+`%)`,r?.({...l});for(let[e,t]of f)t.selectedIndex=s[e].indexOf(l[e]);try{localStorage.setItem(o,JSON.stringify(l))}catch{}}for(let e of n){let t=document.createElement(`label`),n=document.createElement(`select`);t.style.cssText=`display:flex;gap:26px;justify-content:space-between;margin:12px`,t.textContent=c[e];for(let t of s[e]){let r=typeof t==`number`?Math.round(t*(e===`scale`?100:1))+`%`:typeof t==`boolean`?t?`On`:`Off`:t;n.add(new Option(r))}n.onchange=()=>{l[e]=s[e][n.selectedIndex],p()},f.set(e,n),t.append(n),u.append(t)}for(let[e,t]of[[`Reset`,()=>{Object.assign(l,a),p()}],[`Done`,()=>u.close()]]){let n=document.createElement(`button`);n.type=`button`,n.textContent=e,n.onclick=t,n.style.margin=`8px`,u.append(n)}return d.onclick=()=>u.showModal(),u.onkeydown=e=>e.stopPropagation(),u.onkeyup=e=>e.stopPropagation(),u.onclose=()=>e.focus(),i.append(d,u),p(),()=>{u.remove(),d.remove()}}var t=`data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAACIZSURBVHhe7Zt3XBbXtvf303novfdeBaQjvQsIUkR6ERCQIh0pGrFiw4IlGmONxt67sZeoiSb2HpWgRpNojMa6fjPvB2/u5ybknHvOPZ97zvt+zpvvf8+evWfWb81+1sxeew1jf/Inf/Inf/J/DX3GmAtjzI8x5s8Y688Ys2SMKfbt+O+GkrGR8Wc+voHPo2IS+MSUoXzCkHQ+fGA87+0X8NrK0uZbdXWV3L6D/p2o8fYZwF+5dpu/dutb/mb3d/ztnsfc+Rv3+K+v3uHHT5rOy2TSJ2pqahp9B/47oCQUCrtHtY3n73z/DCe/vo5TF27i9MVbOHjqAnYd+ZK27TsBZxd3XioVj+o7+O9A0LfhX4UKY2wIY8yk74HfIhYLq0zNrfgDR8/gzNW7OHDmEg6dvojDZy5i58HPsWbHIdp95EuMqKznRULRQ8aYrO85foM2YyyFMabV98C/mnATE7NrxcOreF//0MeMsaq+HRhj/RhjExhjT3Lyi3DxRjcdOXcVpy7ewukLN3Gk1wEHPseGXYdp2dpdNGveUujpGfKMsfW/Bsi+pOvqGd9LG5rH21jb3RMxlti3w78EBQWFejd3L75kRAM/cXIXrd+wgy8aXsGrqGkcYYx5iUSiaMbYXgNDU4oaGM8XlYzgd+w5RKfO36Azl27Rlds9uPPtI3zT/ZBOf32Ftuw7RtPnLqOJU+ehuLic/ANDeVsHF15RRfUoY2ywhoaSs0Ao2eLW35dfvnIdv//QaYyfPIt3cfXgpVLpmL72/VNRU1NbEBQcxZdVtfBpOWWIS8lFfctEOvb5Ocycs4DX1zfkTIzN+PqGVv6Lcxf4G3fv05HPv6I9h87QmUt3cKP7Me4/ekLfP/6RvuvpoatXbtChY2do8apt1DRmGuUOq6Sc/DKqbRrLDSuu5G1tnXgFuTKlpmbzJ06e406c/gqzFizD5M65aP5gMu83IIRXVlJe0tfOfwYiNTX11UPTc/kJHbO4IdmlGJiYhfiUPAzNLUfjuFk4cuo8rVu/jd+0fS/37aOn9Pz1Ozx/+RqHj5+hrplzaGJLG40vzKPFRRG0oyaADrWGYnu5P81JD6W27AyqLS1DcWEZFQyvoRHVLTRp+nzqmr+S65g6lz/95UXs2nuUFiz5FOOmz0dJTQuyS2tQ3TqBC4uI5dXV1Nf2hpu+Rv9vIdHT01+VOjSHnzh1LkZUN6O4oh5puaUYmjcCg1JzUVTRhNmLPsXmPcdx7NwVXLz1LY6eOotRraPh4+WNfrrqNMmV0cUPGD3fpU3ctRHEdS8g7rQ7PV3N6IsRDHnmAjhaWJB/2EAU14/F3KUbaPueIzhx+jy27jyEroWrqH3KPBSPbEHm8GoMyizC0PxSFJbVwdc/hLfQVvoy01ayr8BeeCTXTrh/iL1wW4CR6GNrZWGTiLFBfytY/1XkcunIgAFBfMuYycgrHknlta2ITUxFamoOsoZVI2t4DRWVN1Hr+Fn4+JPt2Lb3CJVWVkPH0BRiBRWYmlhgsI87pkYZYcMwHdpa5UwHJkfRoZkJ2FbjhU+Hm9HKdC3UBdnC2cEZqjrGkOoYwz0mmeZ8spmOn7qApZ9sRsesxShvmoCE/Cp4x+Uiq7CS/AaEUHxKDuXmlVKoiy2fYy3kO/2F/J4EEX9nmJD/sUrAX60U8ltyRHx7qPDnZCPB7r76/iYymSzf2NCITxuag7TsQmQNK4O9swc+238Mn65YTRERCTQ4oxSVjZPRNnYqnPt5kERBiQyMzMjBw4/sfYLIxtmNLO2dyM4njEILy6l6wQJM2bABSS1t5J+cTlaegTBxcIOlmy8cfUJg5uIDqZ4FBEb2lNU8EQtXbkRZ42T4Dq2EZWgelm8/Rrev3iB7GycKi0mimPAYzlhD5S1joiGMiZLM5IKp4brCa/P9RfybKgFxY4XEzxbxz+fLep8y/2OUlJVUetzdvfjMvBIKjoiFo7MHXbt+lziOo01rNyM0LA7BkQnQ1jEkDU1dsu/nSQ4e/qRr7UiKFg6kEBRL2q1TyXbvCfK9+wjNbzksIg5Jz17B7osrUJ27ipRyayB1DSQ1U3tYuAXAzi8KOhZOYEpacIjLgHvBeLjnd+Dg6asgcHT2i/Pk4tSfPH0CycvVjVdTlB7vY7dMJhJMaHAQcNQsBDoE4D4SoE+fvw+ZTDZFX0+Pj4xOgI1DP0pIGEpHT1+kM19dx8s3HC5dvoHIsHBiTEJmNs6wdHCDqp4JZM6+pJhSQvL6yaRS0w7lYRWkkVlEhmkF0M8ohMaQfCgOLYC0uB6yigkky20mqf9gkps7k5a5I3Rd/CEzciCmYE3RzR/izpNf8I7rvd5NLF25iZKTM8ncxIwsDA14FSV5dV+7GWNxlY5C7u00EdcrHhvYP+YAxpipXK7wwtLaltczNKOGxg9o0brd6FiwGg+++xEPfvgF3z99gTFjxkNVXRdKKprQdfKCVvRQUgqJI7GdC0n0zUhiYEliM0eSuPiT1D8aYkdvkpg7QWxoDaGRLYncgkghPIs0glJJbOFKTN2KmHMSjf70MDiOw9s3b/GOOCxbuRHN7Z0oLakmbSVFXltV+bVMJjP/jb36TjI2u8NfQD91iDhuvZhwVAF0We8fdoC1hqbmC//AEE5X14A65yympo55KGuehkMnv8aLV+/w/dOXvX8J7Nm1G45OrqSgbQZlcwdItQwhMbAimZ0HFL0jSR6WTIqpw0m9rBkKqUWQhAwmifMAkli7k1DPgoT6NiRxCCBmPAA6A6ux+XLP+/Ny9O69E+7e60F10yRUj5qE1rYOmBmZcoZ6+u9kMlGkHmNKMYbCDyYHCR53Nwl5fq2I5zZKQPuUQJ9rALes/jEHyGSytSHh0fyA4HCyt3ehj5ZvQEXrVDRMnIfOj9fjwXc/AODw9u1/GNl9r5tSh2SBCVUhNHaAzGkAZAEJpJRfR8q140i5fSbpL1lLKpMWkGL9BFLMrSFJYBKJ7PyJ6TsRU3TGgKoPcfa7X/DTk5/R3fMYPz9/BdA7fLJ6I6pHTUZ5/ThMmfYh+rt5w9bOiVdXVz9kJmeD0y2Er5dECfgD6UL+boWQo8kC0BwGWstAX4n+IQe4GJmYcelZhZyugQlSkzJo5fo9aJw0D+NnLcGcpRuwff8JPH78BK9fv8ODR0/f/yV+eslh+pyPILPxB+sfS5LEYhJlVJOoop1knctJe/0+Ek5ZDHHFOJIUNJAsu56Yawwx2wQqXbAPPc9e4cKl2zhx9jou3XyAnodPsHPnfkzt/BCjJ3ehrm0qOmYuRkJ8MlnZOMDZzp5XELKMXxdpAQYiNmOovvCXB3UCjlvNQPuE4M4o/88dIJVKP/EfEMoPjE8lJWV1TJk0HR+v2YHJc1ega+kGLF+/B1v2HsPxM5fom7sP8OjH57jR8xTX7z/DG46j3lWfS1wRWFAesdYuUt53mjy6H6P4+Rty6/mBFHefJFY9hVhEIWkOrMT8/efx47Ofcfv2PRz74irOXbuPG9/04OChY7Rw8WrMnrcMU2YvRtvE2Rg/dT7qymtIR0eXgry9eV0V+bnf2j5YT/Dg6VQhz+0VgDsjxs+TJfTb438PnsrKyq+ioxM4Z1cvMjc2w/bt+zB/2QZ0LVmHpet2Yeve4zjy+Xm63f2IuhYswZQZC/D46Ut8++QNbj96gRcchx+ev0bx9NXExq0g2ZnrZHqthwbceUw2V7tJ5dwtYnM3U//SKdh65Dy+OHsRR06ew6Wrt/Hto2f46usrKMzOp7179mHf/iNYuXoz5n/0CaZ0LkLHrI/x8dwFsDPUo0BPTziZGfU+55N6DTdnwsq9GQKeO8jAXZLQLwtF/GQb9ne9BxgwxgqNLax3+YVE/BIZE89HRsaTgaEJxQ/wo88Pn8S6rfuxav0ubNtzFMdPncfVG910t/s+JaemITEpG2PHTkP3wx/x0xsOd394hUcv8T42rNh/jrSWHKLgH37BxxxH+a/ektrhC5SyYDtt2HIAy1ZuwZJV27B++0FcvtWDL09/gbTYQeRq44B1a9ah+85dHD5wGJs3bcfijz55/zTYveoTinEyIxdrS4r2duNcrYxf2SlLd8/0Yz9xOwXg7qoRv0HGT3MTfO+hwn43Q/6Aqqp6mY9/4E/Dqhv4urEdfGPbRD49Zzh5ePtDS1OL2ouyadnsebR7zyEcPX4WJ059javXvsHrN++wfu16cnHpj5EjapGbOQx11a04f/EGfn73H07o/ukNiONw7eFThO+7DOvbP5DFubvUvPEg5s9fgaaxMzFhxkfonLcKh06ex+4t25E9MAYZEZEU5+eH3KxcvH7+DDcuXsDJw0exa8tu2rtjH+a1NWF08gB4GGlQdlB/ak0I5FcNlPJvNynw3I9+xG3V5hZ6C17KGfMM0Gc1fTX/DnV1rdN5xeX8sLIaRMYkwss3GD4DwsjNw5cstNXooxFJtLJrIU2ZOJ1OHj+Db3se4enTn8BxQGn+MDg69sPohmaMq2+h8txCVBVW4PiRU3hBHLqfvMbN71/i6RsOz1+8RtuJa2hYtA5N1W3IL21EWW07qlunY+O2g9iwZAmKYqOoPGEgdRYPRW50IOysHOjG5Yt4+fMT3LtxHRdPn8HM0a2YUV2KPU3RFGKiQMP7G9HeREbcIWPi3haA22HCfezDYCgUpvXqC9CV9AbJv4qinoFBd2j0IN4nIJyCwgdSQHAEfP2D4dDPk4Lt9WhFSSx9sf8ArflkI61YsoauXLn5fmqf/+IMRXp7QV9Xj3R19NA5bjwWTZ6E1opKtIyoxq4N2/Dkl3e4++QNrj98ge/fcPTkwUPkZRYhZWghsvIrkFvWjOWrtuKTmdNRGR+BDzKTaEtLIdUkeEJTRZmsrexp6qTJ798Jnj1+QLsWz8OcplocWLGILo4JpFp7Rsdz2Dvu6zDiMBZYb0Lb4xS4EMP3kd+xr9i/hJWlheWrQYlpfEBwRG9mhgKCwigwMAROTm40Kt6O9jRl0J5PVtHFr67Qxcs36cbNOwDeYWprMyK8PUlNVYMYE5KWnhE6RrfRptnTaX5bC2Y0NGLT8tX4/skL9DwjdD99R9dv3aPUIXlISMp6n1P4cOEKrJw4GqPT4jCnYAiOTSnDqOxgCIUCkogk5O/hSYnhEfT9/XvoOX+MPt+6Gmf3bcG13cvx3ThnfD+REfddPXGvptLLxVpYHCTHYFcruJrq8CpSNrCv2L+Et7WlFT8oMZkLCougoNAICg+PRHhoONyszLG+2InOzmzC9DHjseLDZfRDzwM8uHcPJw4cQFZcDDy8AomJZCSSqxITKZJM04TGjx5NX66eT1tmjMWy9iZsXjAXD3se4Nk7jm7dvU8JSZkUm5xPH85egBUt1ejMTcK6kVm4MK8C9blhYCIpCRVUiIkVKMDVCSHubrR77XJwrx7g5bNu/HjhEB7ODAY2WYF7MxXctyXoaWKYE6BGQz0sKdbbFW5WJrxcypL7iv1LhDjYWPI56alIiIulmOhoxEZGICooGCluhngwL4bOzGnD6MqRVFZSg/axHVi2eCW6pnTSoIgYMrd1JSZRJomaLkm0TIgp6xFTNkJjfR16dn2Es4vHYu+cMdj94Qw8+OYW3b3/mFIzh2NR52ysaanEshEZODCmAN+urKeqrDBiIjkJNAxJomUEJlclNytjSh7gjdktlbh5ZDt69i3Gq1UBoDNR4J63gvZ50MEUhtr+ukhyt6RYDwfE+3v13jxeKnqfSf6bhLnamvPjS4agJHkg5SdEUs6gSCT6e2FiohW4/Y20fnQ1cpKSkZVThPT8coxsbEddVQNioxOhoW1ITFmHpHrmJDbvD+GAHLB+0WBKxqisrsGb00vo8faJdHHVRDqxbBrdPneC1i9ciOV1JVhfPwxfdpbj0ZYWFKdHEVPQJOYcQiIbH5Ia20CqqUsm2ipUEtKPJmTF4dasLHq20hbc/Qxwd9LArTKm0+lqlGiihIFuloh0d6SA/q4YFB6GfrbWvQ5I6Cv2D4jFLMjJ0phfVBvDrW4eSF0lkdQ2NAqZnvbYWe8G7ngHJhTlIzk+kZJTMhE/OB3VtW3IKRwJz6BYEihqkEjbjGSmjiS28YMweyrkB+4Q6xdJTMuasmtb8Pb6Rrw7M52+OziXvvtyJw4umIxNY0bg8oI6+nH3GBSkRIApaJGkoIUkXTshsAmEzNqVNA2NoCFXxJhgI5xr1AX3pSe47xPB7XJD93hr7GhIoqVDfSjaUpU87G0oyNsHoUEhNDAkmLc0MuDFYrHnrzIV+sj+L9TUmIaWqtIJKz01PjvAmJ9T6EorqoJRN8CcvlkYSD1bxlNJUhJSEpIoZfAQJCUMQWNNCyLTS0i/nx8JlLRIYmBNEs9IEnomEotqg8t9QLljDTETN2KGLoipasXz706D69mH199+gS/XzMWdDR347sAsDEkIB9M0BLMOJb1j35Dyh1tJ5BJGOl4DyNlID6N8hHi0XAvcIxdwp5zxdLY1dpX6oWVILKoz0mhTbT5lOOuSnYUl+Tg7c44WZry2uuobZWXFWb/ZbMnpI/sPiMViYbmKRHxbV0mBXIzVqdpPk17tzaADM5upYFAssgcnI3twKsqz8tBc20zeAzNIzdACInV9iE2dIIvJIcW6GcS8R8J483XE3HkGFtdAAhsfYibu8B/xAT18cg/c20f46dw2XDuxlgIGxZNA14SYUzApV80lk+5fiKWPJO2AOKoaFo5zHWrgbhmD+9oYl5sVsSnXGZ15yagYHIOixHhU5ebRrglNNDXaFiYaqtBQlJGyTLxWSSLp3Zz5TwRS2e/XCv8dmnKx4I6VioybnGBC3MlazBtZjOLEOJSnpaIiLQ1zmurRWFYG5wHRJFZUh0TDABJzZ0gDkiEbs5wE4eUQ5CyksIdvYLL9LLGIMmLOgcQcgmBXOR0Pfn6By5fOwiwlD8zcmQTeMSTO+4Csb78kwdz15B/ihZ3jTcBdMQN30ww3Jiij3k2ANCcDpIX4ojItBbnx8RiWkoLKzCxsnDgWu8uC4Kwj5+UySe+OVF9iAkLi/661gKqNmnB7oqkYxhJGKxoD6O2BiZgyLBN1GckYk5+BScOysWFKO0amp8DRqR8J5aok1dDvzeyQ0MoTwrgiCJLLwLzSIBuzAW6vONgcvU6CtGZi/ilgflmwmrEVxvUzwXxiweILiY2aQ3ZXniBm5w7Ma7UH95kquMuauDtfHeMGSOCtLoa6RExeViYU4uuFEfn5KEgdgorMTLTk52Hd5PG4OzODS7aX94oM7iuKCaR75y/d+DcdoOulIzw120/Me+uIeTNFMV1bMxT3t07CtII0TCzMwNyKfGxuq8TuznZUxoXCTF+XFFS1SUnXhCTaxpAY2ULkGgzRpCUQD2sHC8iHuHoB3K59R+Y9P5P93nOk0rkKbNqnYDNXQenjLdA8ep3CLl2k5QdG4vkOxfdL13vrHNCZaoYgEw2YaqpBW12F1JXkZGliAg9Pn/ezr214McYWF6Kzogybpo3D008bMT1ah5cwVtBHl5utZxj37Je3/60DNPx1heeODxLw2VYingnEW5OcNJ+/u9jAfbW0DXNKs7CopghbWobT420z8NnUWlSEe0BZUQmq2oakbWYPRS0DkutbkMzKhaRxhZCuOkaivAZi/ROJpTRBad1RDHz4hIpfAxNecKh6yiHj5nlsPl4J7rgmuMMMtyZL0Vg7EI7FNdC3ticzA20y1FInDV19qGhoUe+izMfLnybU1WLdpHZ0VY/AitZaHOgai2cH5uN4oztvp8jW/FaYQKS8rGPZNv7i/Ud/NSEi6acmOHolR8B3+Qp5kUA0vTcX0JJoAe7xHO7zrmasrMvHgY5qurVxFj6eUI+JGaHIC7AhoViBNHUMyMjBA9qWztTrBGUzO1Kx6UfKcdmkMH4JiTtWQDi4hFjCCGIN80i2bA9qD6/FnkNDgANK4HYwnJ2kjNLBLtCrHguVlpnQ8/SHmpEZqekZkpq2HnRMbaCmbUAKCnIaFBqJ1OgYzG8fjcPzptD+aaNwfuUEPP9yHX5cm84PspZ09+7p9ApTZMxAzcrjRUDnRl6UNekvzwAjqeCjU3lC/kGhgLdTEl3pbdNkrHp9ewzPfb+Gzs2tp6urxtHZT2dQXX4mBTg5kJ2RAWmrqpCKsur7vQB9czuy8Y8hXTt3UtU2IF0bR6hZOpCCfxxJmmeTxoqD5LHkU6qYkEqnV1iA28aAtQwbx9th0JAoaKWVQ9w6D/IJc6AaMhCqxpakom9Cihq60HXsDwM7N9LQ1icFuRJpqavD1swMHo7OmFJTiju7FuGHA/Px/OIucBfGcQ0Rmr1CvXt1aCkoj1JIqOJZ5gc8c4r8owNEjKXODhXyXKeQa+8v6O0Q29vupCDcenH7JJ778TCeHF9MG2aNoaGhgeRtY0FGWuoQCwUw1jckRxsHUtPUIW09Y7L1CYPX8CZYhkaTmpYBSXQsYWhiibQAE6yZ60c440DcYWVwR/rjzIlJGHrkMFS2fQ7Zwo2k0bGQ1HPKSM3GCRoOrlC26Qe5lglp+w+EWdhg6Jnbvb+GqpoWqatrQi6TwdrYCD4OdhiZmYhbB1eBe3ET3ItdWFXnzCv9WrOgoWl0VWbg9KNA0WC+mIn/UHegmGgouP1mioB/0yLgkwwEN35tl0RZa915+egM/+z+ZeqoKqKBLg7kYmpASjIJ5BIxtNVUoK+pgYSYeHJxdCMDfSOytLAjt5RCRJY2IDXcHV1ZctzpEoPbJwK3ToAjDcpUVZlAEau2ofDSfYSfukhWC1eQTkkNaQwIJ3UrR1IzsYaSliHk/YOhM30RzNtmQd8jEHq9M0LLkNx9AuHi4g4VJWXIpBJoq6rA08YcGcE+2L9yHjjuGS5vLuZd5GxnrxC5qqqnEmN6v5f9KxqMZaxJFfLcWgFejhbyyQaC99O/t3StPiWUnty+wNemJJKvtRkZqCqRkkRIplpqZKKlDjNdbZgZGsHVzpma8oZRrKsThvtoYUmOInV/qEHcNhG4LQq42KGOiREyBNsYQNfWDSp+0aQZkwqVtEKoRaeQhnsAqTu4k4qVI6kaWZCKvhmp9POHetMMOH1+iVyHV5GxrTtUDSzJ2ScYqbnDYWRsDhNj0978A9RVVUhdrgB7YwM+vr8T1k4Zh7d31/GDnVQfMcaUf6tXlDiyt3jjv/BRFq240y7iuZ0C4hYLuI0JQr4/Y6N7S16mFGXwozLSyFBDjSRCUW82laRCGTnoaFGgsRZiLLVQ6qNLs5PV6eokHeLW64Bbw8AtZXSjTURzEjWoOH4AuXoFkIaTL2m4+UHHzQsa9v2g7OYLlcgEqPmEoFe8qo0zadi7k5aTN2n7RJB+UjFpJBeRduBAMolKJ3XPUPINT8TocTPg6uYNB8d+sLVzIGsbe7I2MyUNJTmvIBLwptpqfIi1Cb95xihuYl7YH94HRCm1i3/7mwWoibc9nijkueMiwiEJcVsZrjUyflEY4yf7ySnZmNEgA0aZtkIqchFSW4iQNhVL6fZ0OV4ul4DbJAC3juHpbAF9VinDjhpflHqYkaOWBpmaWJGRuQ0Zu3uTVVwaOQyrhkvrFHKZv5zCNu9GycmvMWDjDvLqnEue1c1wyy2HbXgSabsHkoaLD9Ts+kPR0o2kTv40uLEdk2fOh/+AcDg4ucPL2x/e3n7k5eZGelqavW9+25UVFIIVJII5qgqS1z4Wxnx5pCtvoqU27neC+2IiFJZtShHx3D4Rx91SI+5bO+K+9eb4uyE8d9oW3Alj4j7XJ+6kHsefVOW5EzJwOxXweJEcR0bKMX2gIjIdNSjMwhCexoYIc+2HxqIiCguOeB+xdcxsyNTRlZydXeDh5we/9AIkdi1G+5mz+OzhQzSePkXDuuZQbM4weAdHwNbNG3q2/aBp5QKZoTW0nbwpo24MdUyfRxFRg+DlHwz/oDB4+wYgNCwSFsZGvFwmPdG7g/2fmpSlUnsFiWi2ua7GS3MD3UO/V/xHxL6qghUfDxLzD+Yo8O/2G/H81348fymWf3eiP//zFmP+zhx1/lCtIr9siPinEf2ElGihSsEWxrDSN4apoSlsrG3h7+qEKB83RAUGIiYihprqm2h4aQV5+AaSqakFRbvY0ihvTawcLMaydB3srnDBha5EbKvyxMfpeliRqoAyN0242TuQnpkNGTv1h+/gdORVN1NsUgY5uHhSeHQsogYmIDQyBkEh4YiMjoeLSz9eKhat7CvqPVKpja6upm/f5r+IJmNRCZqCaSMd2ZY2T7b3g/5sR5UtW5quwcbFSFieFmOejAlzNJSUuFAXW7i79CNPTy/yCwhCRGQUYuMGYVBiCpKHZGJwWjalDM2lhlHj0LVgKdXUjUJGfDwmRprStVYh/bRagncnY8Ddmgx8EYtXWxXQPY5hQrAuIgKCkZSaRZmFZRSZkEYurj7k5OpJvgEhCI+OQ2RMPCKi4xAdOwix8YlISEjm9XR1X77fB/lnoyQVr4gL8OUzh6QhMCTiv4wYnIL0zBykZ2Yjp6CYaupaqW1sB9onzED9qDGor29GS00TFkzowOopHTjYOQqXPirDo70NuLOmBmdnlWLN6GrMGtOG6mEFiB44CP29/OHu6UfB4bEUHhWPmLjB7+9+3KBkxCemUHxCMmJiB6G4qBQxEVG8TCLq7Gvv/zpqSrJ2WwtzPn1oJp+TV0wJg9OQlp6NrKx85BUUo7GpmSZP7KCggGAkD07hpk3rxIRJ01BeUYvU1Cxkp2ViVEUVutrHYHXXTNqxcjkWTu/EpKZGjCwsxJDUdMRHRiEmPAq9AsPCo+Ds7Ias7GFUMqKaklLTkZqWicysXKSlZ6GgsAQZQzN4W3NzXklJqa6vvf8UxELhB/q6unzy4BS+srKB8gvKkF9QRmPbJ9HU8eMpwMePV5TLealUxpubW/OREdF8ako6CgvLkJdXjJKiEpSXlKG6tBz1I+tQWlyGwmHFKCgoRkHRCGRk5lN4cATn5u7J6+rqvT+XlbUDX11Vg7Fj2ik3rxAFhcWoGllDQ9LSeQMDfV4sFrb1tfOfikQoTFdVVn4WFhbJt7aN4+bO/ZBam0bB2d6BV1JShkQiGi8UCjOkUukeuVzxrVyuyPdzdUN17SgML63EiPJqVFRUo7KqBmVlFRgxohLlFdUoGT6CtLW0eRUVFV5RUfGCglTaIJdJxsvlcjI0MORLh5dS1+wutLa0ISYqmtdQV30mFArT+9r3L0EiYc5SqeRof3d3flhuLm9ibNpbtnpaLP5Dja+9SCRYqq2lw1dX16NxVBtqahtQNbIW1SPrUFVVg5rqBoz9YDwNTU3nJGLJi9465N9WgIvFYn8FBdkpHW1dPjUllffy9OJlUumx3uXK7y/1r0cgFgtHyaTSM4oKCk2MMWHfDr+iLpPKfs7Jzudnz+rqjRWobxiFuvom1NU1YvTosZg1s4u8PH14sVi0vO/gXxEpKiq2yGSyM2KxsLnvwf/nEYkEi318fPltW3Zg3vyFmDt3ARZ8uBBdXfOwbNlydHbO5nS0dXrT172f0vz70ZuX19PT41OTkviS4hK+srySr64ayRcOK+KHpqXzAf4DeDUVldN9x/1boaysXCoUCrdKJNLTMonsskQiuyaVyr4SCsWfScXihbq66r0fU/1/Q2+Q+6dVd//Jn/zJn/w1/g8uJtfIUQhaDwAAAABJRU5ErkJggg==`,n=class{constructor(e){this.options=e,this.restorePosition=``,this.remaining=0,this.listening=!1,this.clock=()=>{let e=performance.now();this.visibleSince!==void 0&&(this.remaining=Math.max(0,this.remaining-(e-this.visibleSince))),this.visibleSince=document.hidden?void 0:e,clearTimeout(this.timer),this.remaining?document.hidden||(this.timer=setTimeout(this.clock,Math.ceil(this.remaining))):(this.update?.(),this.release?.(),this.release=void 0,this.stopClock())}}stopClock(){this.listening&&document.removeEventListener(`visibilitychange`,this.clock),this.listening=!1,this.frame!==void 0&&cancelAnimationFrame(this.frame),this.frame=void 0,this.visibleSince=void 0,clearTimeout(this.timer)}start(e,n,r){let i=this.options.target;if(!i||typeof document>`u`)return Promise.resolve();this.parent=i,this.release?.(),this.release=void 0,e||clearTimeout(this.timer);let a=i.querySelector(`:scope > [data-maverick-loading]`),o=Number(a?.dataset.started),s=a?.querySelector(`img`)?.src||a?.shadowRoot?.querySelector(`img`)?.src||t;this.root||(this.restorePosition=i.style.position,getComputedStyle(i).position===`static`&&(i.style.position=`relative`));let c=this.root=a||document.createElement(`div`);c.dataset.maverickLoading=``,a||i.appendChild(c),c.style.cssText=`position:absolute;inset:0;z-index:2147483646;overflow:hidden;display:grid;place-items:center;color:#edfaff;font:14px system-ui;text-align:center;pointer-events:auto`,c.style.background=`radial-gradient(ellipse,#162f42,#050811 70%)`,this.options.background&&CSS.supports(`color`,this.options.background)&&(c.style.backgroundColor=this.options.background,c.style.backgroundImage=`none`);let l=this.options.accent;c.style.setProperty(`--accent`,l&&CSS.supports(`color`,l)?l:`#29e5ff`);let u=c.shadowRoot||c.attachShadow({mode:`open`});u.innerHTML=`<style>
      section{width:min(72%,440px);position:relative}
      section:before,section:after{content:"";position:absolute;top:-70vh;bottom:-70vh;width:3px;transform:skew(-24deg);background:var(--accent);left:-15%;box-shadow:-14px 0 0 9px #24c5ff22}
      section:after{left:115%;background:#ff9137;box-shadow:14px 0 0 9px #ff913722}
      img{max-width:100%;max-height:30vh;object-fit:contain}
      strong{font:italic 900 clamp(20px,4vw,42px) system-ui;letter-spacing:.08em}
      p{font:700 14px monospace;text-transform:uppercase;letter-spacing:.28em;overflow-wrap:anywhere}
      aside{height:5px;overflow:hidden;transform:skew(-24deg);background:#344653;margin-bottom:10px}
      i{display:block;width:35%;height:100%;background:linear-gradient(90deg,var(--accent),white,#ff9336);animation:slide 1.25s ease-in-out infinite alternate}
      @keyframes slide{to{transform:translateX(185%)}}
      @media(prefers-reduced-motion:reduce){i{animation:none;width:100%}}
      button{font:inherit;padding:9px 18px;margin:4px;color:white;background:#162b43;border:1px solid var(--accent);cursor:pointer}
    </style><section><img alt="Maverick"><strong hidden>MAVERICK</strong><p role="status"></p><aside><i></i></aside><span></span><div><button>Retry</button><button>Back</button></div></section>`;let d=u.querySelector(`img`),f=u.querySelector(`p`),p=u.querySelectorAll(`button`),m=u.querySelector(`div`);m.hidden=!0,c.replaceChildren(),p[0].onclick=n,p[1].onclick=r;let h=()=>{this.options.logo&&(d.hidden=!1,u.querySelector(`strong`).hidden=!0,d.alt=this.options.logoAlt||`Game logo`,d.src=this.options.logo)};return d.onerror=()=>{d.src===t?(d.hidden=!0,u.querySelector(`strong`).hidden=!1):(d.src=t,d.alt=`Maverick`)},d.src=s,c.style.visibility=e?`visible`:`hidden`,e||(this.timer=setTimeout(()=>{c.style.visibility=`visible`},150)),this.update=()=>{!this.remaining&&this.options.logo&&d.getAttribute(`src`)===s&&h();let t=this.current,n=t?.phase===`failed`;m.hidden=!n,p[1].hidden=e||t?.error?.stage===`commit`,n&&(c.style.visibility=`visible`,p[0].textContent=t?.error?.stage===`commit`?`Restart`:`Retry`),f.textContent=n?`Unable to load`:this.options.label||`Loading`,u.querySelector(`aside`).hidden=n,u.querySelector(`span`).textContent=n?t?.error?.assetId||`Please try again`:t?.total&&t.completed<t.total?t.completed+` / `+t.total:t?.phase===`preparing`?`Preparing`:``},e&&!this.options.quickPlay&&!this.remaining&&!this.current&&(this.remaining=5e3,Number.isFinite(o)&&o>=0&&o<=performance.now()&&!document.hidden&&(this.visibleSince=o),this.frame=requestAnimationFrame(()=>{this.listening=!0,document.addEventListener(`visibilitychange`,this.clock),this.clock()})),this.update(),this.remaining?new Promise(e=>{this.release=e}):Promise.resolve()}attach(e){this.options.target=e}hide(){clearTimeout(this.timer),this.root&&(this.root.style.visibility=`hidden`)}show(e){this.current=e,this.update?.()}close(){this.stopClock(),this.release?.(),this.release=void 0,this.remaining=0,this.root?.remove(),this.parent&&(this.parent.style.position=this.restorePosition),this.root=this.parent=this.update=void 0}},r=class e extends Error{constructor(t,n,r){super(`Loading `+t+(n?` (`+n+`)`:``)),this.stage=t,this.assetId=n,this.reason=r,this.name=`LoadingError`,Object.setPrototypeOf(this,e.prototype)}},i=class{constructor(e,t){this.add=e,this.scope=t}image(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`image`,scope:this.scope})}audio(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`audio`,scope:this.scope})}json(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`json`,scope:this.scope})}font(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`font`,scope:this.scope})}task(e,t,n=!1,r){this.add({id:e,url:``,kind:`task`,task:t,optional:n,dispose:r,scope:this.scope})}manifest(e){let t=t=>{if(!e.version||/^(data|blob):/.test(t))return t;let[n,r]=t.split(`#`);return n+(n.includes(`?`)?`&`:`?`)+encodeURIComponent(e.cacheBustParam||`v`)+`=`+encodeURIComponent(e.version)+(r?`#`+r:``)};for(let n of Object.keys(e.images||{}))this.image(n,t(e.images[n]));for(let n of Object.keys(e.sounds||{}))this.audio(n,t(e.sounds[n]))}},a={phase:`idle`,target:``,stage:``,completed:0,total:0,requestId:0,warnings:[]},o=``,s=class{constructor(e={},t){if(this.options=e,this.adapter=t,this.state=a,this.listeners=new Set,this.entries=new Map,this.next=0,this.boot=!0,this.disposed=!1,this.committed=!1,this.limit=e.concurrency??4,this.timeout=e.timeoutMs??3e4,!Number.isInteger(this.limit)||this.limit<1||this.limit>64||!Number.isFinite(this.timeout)||this.timeout<=0)throw RangeError(`Invalid loading budget`);this.screen=new n(e)}attach(e){this.screen.attach(e)}revealTransition(){this.screen.hide()}get snapshot(){return this.state}get busy(){return!!this.pending}has(e){return this.entries.has(e)}get(e){let t=this.entries.get(e);if(!t)throw Error(`Asset unavailable: `+e);return t.value}subscribe(e){return this.listeners.add(e),e(this.state),()=>{this.listeners.delete(e)}}emit(e){let t=this.state=Object.freeze({...this.state,...e});this.screen.show(t),this.listeners.forEach(e=>{if(this.state===t)try{e(t)}catch(e){console.error(e)}})}release(e,t){e.kind===`task`?e.dispose?.(t):this.adapter?this.adapter.release(e.kind,e.id,t):e.kind===`font`&&document.fonts.delete(t)}drop(e,t){this.entries.delete(e);try{this.release(t.item,t.value)}catch(e){console.error(e)}}releaseScene(e){e&&this.entries.forEach((t,n)=>{t.scopes.delete(e)&&!t.scopes.size&&this.drop(n,t)})}async load(e,t,n){if(e.task)return e.task(t,n);if(this.adapter)return this.adapter.load(e.kind,e.id,e.url,t,n);if(e.kind===`font`){let n=await new FontFace(e.id,`url(`+JSON.stringify(e.url)+`)`).load();return t.aborted||document.fonts.add(n),n}if(e.kind===`image`){let t=new Image;return t.src=e.url,await t.decode(),t}let r=await fetch(e.url,{signal:t});if(!r.ok)throw Error(`HTTP `+r.status);return e.kind===`json`?r.json():r.arrayBuffer()}run(e,t,n=()=>{},s){if(this.disposed||!e||this.committed||this.state.phase===`ready`||this.state.error?.stage===`commit`)throw Error(`Invalid loading request`);let c=this.boot,l=this.abandon;this.pending?.abort(),l?.();let u=this.pending=new AbortController,d=u.signal,f=++this.next,p=()=>!d.aborted&&this.pending===u,m=()=>{if(!p())throw new r(`cancelled`)},h=new Set;this.entries.forEach((e,t)=>{e.scopes.size||h.add(t)});let g=()=>h.forEach(e=>{let t=this.entries.get(e);t&&!t.scopes.size&&this.drop(e,t)});this.abandon=g;let _=()=>{p()&&!this.committed&&this.state.phase!==`ready`&&this.state.error?.stage!==`commit`&&(u.abort(),g(),this.pending=this.abandon=void 0,this.screen.close(),this.emit({phase:`cancelled`,stage:`cancelled`}))},v=()=>{if(!p()||this.state.phase!==`failed`||this.state.error?.stage===`commit`)throw Error(`Request cannot retry`);return this.abandon=void 0,this.run(e,t,n,s)},y=this.screen.start(c,()=>{this.state.error?.stage===`commit`?location.reload():v()},_),b=new Map,x=new Map,S=!1,C=e=>{if(S||!e.id||!e.task&&!e.url)throw new r(`declaration`,e.id);e.url&&(this.options.baseURL||typeof document<`u`)&&(e.url=new URL(e.url,this.options.baseURL||document.baseURI).href);let t=b.get(e.id)||this.entries.get(e.id)?.item;if(t&&(t.kind!==e.kind||t.url!==e.url||e.task&&t.scope!==e.scope))throw new r(`conflict`,e.id);x.has(e.id)||x.set(e.id,new Set),x.get(e.id).add(e.scope),b.has(e.id)&&e.optional||b.set(e.id,e)};this.emit({...a,target:e,requestId:f,phase:`loading`,stage:`declaration`});let w=Promise.resolve().then(async()=>{m();for(let[n,a]of[[s,o],[t,e]]){let e=n?.(new i(C,a));if(e&&typeof e.then==`function`)throw S=!0,Promise.resolve(e).catch(()=>{}),new r(`asynchronous declaration`)}S=!0;let a=new Map;b.forEach(e=>{let t=e.kind+`:`+(e.kind===`task`||e.kind===`font`?e.id:e.url);a.has(t)||a.set(t,[]),a.get(t).push(e)});let c=Array.from(a.values());this.emit({total:c.length,stage:`assets`});let l=0,u=async()=>{for(;l<c.length;){m();let e=c[l++],t=e.find(e=>!e.optional)||e[0];if(t.url&&t.kind!==`font`&&!this.entries.has(t.id)){let e=Array.from(this.entries.values()).find(e=>e.item.kind===t.kind&&e.item.url===t.url);if(e){let n=this.adapter?.alias?this.adapter.alias(t.kind,e.item.id,t.id,e.value):e.value;this.entries.set(t.id,{item:t,value:n,scopes:new Set}),h.add(t.id)}}if(!this.entries.has(t.id)){let e=new AbortController,n,i=!1,a=()=>e.abort();d.addEventListener(`abort`,a);try{let o=await new Promise((o,s)=>{e.signal.addEventListener(`abort`,()=>s(new r(d.aborted?`cancelled`:`timeout`,t.id)),{once:!0});let c=()=>{clearTimeout(n),!i&&!e.signal.aborted&&(n=setTimeout(a,this.timeout))};c(),this.load(t,e.signal,c).then(n=>{e.signal.aborted?this.release(t,n):o(n)},s)});p()||(this.release(t,o),m()),this.entries.set(t.id,{item:t,value:o,scopes:new Set}),h.add(t.id)}catch(e){if(m(),!t.optional)throw e instanceof r?e:new r(`asset`,t.id,e);this.emit({warnings:[...this.state.warnings,t.id]})}finally{i=!0,clearTimeout(n),d.removeEventListener(`abort`,a)}}m();let n=this.entries.get(t.id);for(let r of e){if(!n||this.entries.has(r.id))continue;let e=this.adapter?.alias?this.adapter.alias(r.kind,t.id,r.id,n.value):n.value;this.entries.set(r.id,{item:r,value:e,scopes:new Set}),h.add(r.id)}this.emit({completed:this.state.completed+1})}},f=await Promise.all(Array.from({length:Math.min(c.length,this.limit)},()=>u().then(()=>void 0,e=>e)));m();let g=f.find(Boolean);if(g)throw g;this.emit({phase:`preparing`,stage:`commit`}),m(),this.committed=!0;try{await n(d)}catch(e){throw new r(`commit`,void 0,e)}finally{this.committed=!1}m(),x.forEach((e,t)=>e.forEach(e=>this.entries.get(t)?.scopes.add(e))),this.emit({phase:`ready`,stage:`presentation`}),await y,m(),this.boot=!1,this.pending=this.abandon=void 0,this.screen.close(),this.emit({phase:`active`,stage:`active`})}).catch(e=>{m(),this.entries.forEach((e,t)=>{e.scopes.size||h.add(t)});let t=e instanceof r?e:new r(`declaration`,void 0,e);throw this.emit({phase:`failed`,stage:t.stage,error:t}),t});return w.catch(()=>{}),{ready:w,cancel:_,retry:v}}dispose(){this.disposed||(this.disposed=!0,this.pending?.abort(),this.pending&&this.emit({phase:`cancelled`,stage:`cancelled`}),this.pending=this.abandon=void 0,this.screen.close(),this.entries.forEach((e,t)=>this.drop(t,e)),this.listeners.clear())}};function c(e,t,n){if(n===void 0&&(n=`v`),!t||/^(data|blob|about|javascript):/i.test(e))return e;var r=e.indexOf(`#`),i=r>=0?e.slice(0,r):e,a=r>=0?e.slice(r):``,o=i.indexOf(`?`),s=o>=0?i.slice(0,o):i,c=o>=0?i.slice(o+1):``,l=encodeURIComponent(n),u=encodeURIComponent(t);if(!c)return`${s}?${l}=${u}${a}`;var d=c.split(`&`).filter(function(e){return e.length>0}),f=!1,p=d.map(function(e){var t=e.indexOf(`=`),r=t>=0?e.slice(0,t):e;return r===l||decodeURIComponent(r)===n?(f=!0,`${l}=${u}`):e});return f||p.push(`${l}=${u}`),`${s}?${p.join(`&`)}${a}`}(function(){function e(e){this._shakeIntensity=0,this._shakeRemaining=0,this._shakeOffset={x:0,y:0},this.viewportWidth=e.viewportWidth,this.viewportHeight=e.viewportHeight,this.x=e.x??e.viewportWidth/2,this.y=e.y??e.viewportHeight/2,this.zoom=Math.max(.01,e.zoom??1),this.rotation=e.rotation??0,this.bounds=e.bounds,this.followLerp=Math.min(1,Math.max(0,e.followLerp??1)),this.clampToBounds()}return Object.defineProperty(e.prototype,"ShakeOffset",{get:function(){return this._shakeOffset},enumerable:!1,configurable:!0}),e.prototype.shake=function(e,t){this._shakeIntensity=Math.max(0,e),this._shakeRemaining=Math.max(0,t)},e.prototype.update=function(e){if(this.followTarget){var t=this.followTarget.Config.pos?.x??0,n=this.followTarget.Config.pos?.y??0,r=this.followLerp>=1?1:1-(1-this.followLerp)**Math.max(1,e*60);this.x+=(t-this.x)*r,this.y+=(n-this.y)*r}this.clampToBounds(),this._shakeRemaining>0&&(this._shakeRemaining=Math.max(0,this._shakeRemaining-e),this._shakeOffset=this._shakeRemaining===0?{x:0,y:0}:{x:(Math.random()*2-1)*this._shakeIntensity,y:(Math.random()*2-1)*this._shakeIntensity})},e.prototype.clampToBounds=function(){if(this.bounds){var e=this.viewportWidth/(2*this.zoom),t=this.viewportHeight/(2*this.zoom),n=this.bounds.x+e,r=this.bounds.x+this.bounds.width-e,i=this.bounds.y+t,a=this.bounds.y+this.bounds.height-t;this.x=n<=r?Math.min(r,Math.max(n,this.x)):this.bounds.x+this.bounds.width/2,this.y=i<=a?Math.min(a,Math.max(i,this.y)):this.bounds.y+this.bounds.height/2}},e.prototype.worldToScreen=function(e){var t=e.x-(this.x+this._shakeOffset.x),n=e.y-(this.y+this._shakeOffset.y),r=Math.cos(this.rotation),i=Math.sin(this.rotation),a=t*r-n*i,o=t*i+n*r;return{x:a*this.zoom+this.viewportWidth/2,y:o*this.zoom+this.viewportHeight/2}},e.prototype.screenToWorld=function(e){var t=(e.x-this.viewportWidth/2)/this.zoom,n=(e.y-this.viewportHeight/2)/this.zoom,r=Math.cos(-this.rotation),i=Math.sin(-this.rotation);return{x:t*r-n*i+(this.x+this._shakeOffset.x),y:t*i+n*r+(this.y+this._shakeOffset.y)}},e.prototype.isVisible=function(e){var t=this.viewportWidth/(2*this.zoom),n=this.viewportHeight/(2*this.zoom),r=Math.abs(Math.cos(this.rotation)),i=Math.abs(Math.sin(this.rotation)),a=t*r+n*i,o=t*i+n*r,s=this.x+this._shakeOffset.x,c=this.y+this._shakeOffset.y,l=s-a,u=s+a,d=c-o,f=c+o;return e.x<=u&&e.x+e.width>=l&&e.y<=f&&e.y+e.height>=d},e})();var l=function(e,t){return l=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(e,t){e.__proto__=t}||function(e,t){for(var n in t)Object.prototype.hasOwnProperty.call(t,n)&&(e[n]=t[n])},l(e,t)};function u(e,t){if(typeof t!=`function`&&t!==null)throw TypeError(`Class extends value `+String(t)+` is not a constructor or null`);l(e,t);function n(){this.constructor=e}e.prototype=t===null?Object.create(t):(n.prototype=t.prototype,new n)}var d=function(){return(d=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n])Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e}).apply(this,arguments)};function f(e,t,n,r){return new(n||=Promise)(function(i,a){function o(e){try{c(r.next(e))}catch(e){a(e)}}function s(e){try{c(r.throw(e))}catch(e){a(e)}}function c(e){e.done?i(e.value):function(e){return e instanceof n?e:new n(function(t){t(e)})}(e.value).then(o,s)}c((r=r.apply(e,t||[])).next())})}function p(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o={next:s(0),throw:s(1),return:s(2)};return typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(s){if(r)throw TypeError(`Generator is already executing.`);for(;o&&(o=0,s[0]&&(n=0)),n;)try{if(r=1,i&&(a=s[0]&2?i.return:s[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,s[1])).done)return a;switch(i=0,a&&(s=[s[0]&2,a.value]),s[0]){case 0:case 1:a=s;break;case 4:return n.label++,{value:s[1],done:!1};case 5:n.label++,i=s[1],s=[0];continue;case 7:s=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(s[0]===6||s[0]===2)){n=0;continue}if(s[0]===3&&(!a||s[1]>a[0]&&s[1]<a[3])){n.label=s[1];break}if(s[0]===6&&n.label<a[1]){n.label=a[1],a=s;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(s);break}a[2]&&n.ops.pop(),n.trys.pop();continue}s=t.call(e,n)}catch(e){s=[6,e],i=0}finally{r=a=0}if(s[0]&5)throw s[1];return{value:s[0]?s[1]:void 0,done:!0}}}function m(e,t,n){if(n||arguments.length===2)for(var r=0,i=t.length,a;r<i;r++)(a||!(r in t))&&(a||=Array.prototype.slice.call(t,0,r),a[r]=t[r]);return e.concat(a||Array.prototype.slice.call(t))}var h={xOffset:0,yOffset:0,width:10,height:10,color:`#0f0`},g=function(){function e(e,t){this.element=e,this.config=d(d({},h),t)}return Object.defineProperty(e.prototype,"XOffset",{get:function(){return this.config.xOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Color",{get:function(){return this.config.color},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"YOffset",{get:function(){return this.config.yOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Height",{get:function(){return this.config.height},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Width",{get:function(){return this.config.width},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"XPos",{get:function(){return this.element.getWorldPosition().x+this.config.xOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"X2Pos",{get:function(){return this.element.getWorldPosition().x+this.config.xOffset+this.config.width},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"YPos",{get:function(){return this.element.getWorldPosition().y+this.config.yOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Y2Pos",{get:function(){return this.element.getWorldPosition().y+this.config.yOffset+this.config.height},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"OneWay",{get:function(){return!!this.config.oneWay},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Slope",{get:function(){return this.config.slope},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Radius",{get:function(){return this.config.radius},enumerable:!1,configurable:!0}),e}();function _(e,t){var n=e.Radius,r=t.Radius;if(n!==void 0&&r!==void 0){var i=e.XPos+e.Width/2,a=e.YPos+e.Height/2,o=t.XPos+t.Width/2,s=t.YPos+t.Height/2,c=i-o,l=a-s,u=n+r;return c*c+l*l<=u*u}return n===void 0?r===void 0?e.XPos<=t.X2Pos&&e.X2Pos>=t.XPos&&e.YPos<=t.Y2Pos&&e.Y2Pos>=t.YPos:v(t.XPos+t.Width/2,t.YPos+t.Height/2,r,e):v(e.XPos+e.Width/2,e.YPos+e.Height/2,n,t)}function v(e,t,n,r){var i=Math.max(r.XPos,Math.min(e,r.X2Pos)),a=Math.max(r.YPos,Math.min(t,r.Y2Pos)),o=e-i,s=t-a;return o*o+s*s<=n*n}var y=function(){function e(e,t){e===void 0&&(e=1),t===void 0&&(t=0xffffffff),this.ownedBoxes=new Map,this.boxes=[],this.isActive=!1,this.layer=e,this.mask=t}return Object.defineProperty(e.prototype,"Active",{get:function(){return this.isActive},set:function(e){this.isActive=e},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Boxes",{get:function(){return this.boxes},enumerable:!1,configurable:!0}),e.prototype.addBox=function(e){this.boxes.push(e)},e.prototype.replaceOwnedBoxes=function(e,t){for(var n,r=this.ownedBoxes.get(e)??[],i=0,a=t;i<a.length;i++){var o=a[i];if(this.boxes.includes(o)&&!r.includes(o))throw Error(`Collision box is already owned by another source.`)}for(var s=0,c=r;s<c.length;s++){var o=c[s],l=this.boxes.indexOf(o);l>=0&&this.boxes.splice(l,1)}(n=this.boxes).push.apply(n,t),t.length?this.ownedBoxes.set(e,m([],t,!0)):this.ownedBoxes.delete(e)},e.prototype.canCollideWith=function(e){return(this.layer&e.mask)!==0&&(e.layer&this.mask)!==0},e.prototype.collidesWithElement=function(e){var t=e.Config.collisions;if(!this.isActive||!t?.Active||!this.canCollideWith(t))return!1;for(var n=t.Boxes,r=0;r<this.boxes.length;r++)for(var i=0;i<n.length;i++)if(_(this.boxes[r],n[i]))return!0;return!1},e}(),b=function(){function e(e){e===void 0&&(e=64),this._cells=new Map,this._cellSize=Math.max(8,e)}return e.prototype.clear=function(){this._cells.clear()},e.prototype.insert=function(e){var t=e.Config.collisions;if(t?.Active)for(var n=0;n<t.Boxes.length;n+=1)for(var r=t.Boxes[n],i=Math.floor(r.XPos/this._cellSize),a=Math.floor(r.X2Pos/this._cellSize),o=Math.floor(r.YPos/this._cellSize),s=Math.floor(r.Y2Pos/this._cellSize),c=o;c<=s;c+=1)for(var l=i;l<=a;l+=1){var u=`${l},${c}`,d=this._cells.get(u);d||(d=new Set,this._cells.set(u,d)),d.add(e)}},e.prototype.queryRect=function(e){for(var t=Math.floor(e.x/this._cellSize),n=Math.floor((e.x+e.width)/this._cellSize),r=Math.floor(e.y/this._cellSize),i=Math.floor((e.y+e.height)/this._cellSize),a=new Set,o=r;o<=i;o+=1)for(var s=t;s<=n;s+=1){var c=this._cells.get(`${s},${o}`);if(c)for(var l=Array.from(c),u=0;u<l.length;u+=1)a.add(l[u])}return Array.from(a)},e}(),x=function(){function e(e){e===void 0&&(e=64),this._activePairs=new Map,this._instanceIds=new WeakMap,this._nextId=1,this._spatial=new b(e)}return e.prototype.getElementId=function(e){var t=this._instanceIds.get(e);return t===void 0&&(t=this._nextId++,this._instanceIds.set(e,t)),t},e.prototype.pairKey=function(e,t){var n=this.getElementId(e),r=this.getElementId(t);return n<r?`${n} ${r}`:`${r} ${n}`},e.prototype.step=function(e){var t,n,r,i,a,o,s,c,l,u,d,f;this._spatial.clear();for(var p=0;p<e.length;p+=1)this._spatial.insert(e[p]);for(var m=new Map,h=new Set,p=0;p<e.length;p+=1){var g=e[p],_=g.Config.collisions;if(_?.Active&&_.Boxes.length!==0)for(var v=0;v<_.Boxes.length;v+=1)for(var y=_.Boxes[v],b=this._spatial.queryRect({x:y.XPos,y:y.YPos,width:y.Width,height:y.Height}),x=0;x<b.length;x+=1){var S=b[x];if(g!==S){var C=this.pairKey(g,S);h.has(C)||(h.add(C),_.collidesWithElement(S)&&(m.set(C,[g,S]),this._activePairs.has(C)?((n=(t=g.Config.collisions)?.onCollisionStay)==null||n.call(t,S),(i=(r=S.Config.collisions)?.onCollisionStay)==null||i.call(r,g)):((o=(a=g.Config.collisions)?.onCollisionEnter)==null||o.call(a,S),(c=(s=S.Config.collisions)?.onCollisionEnter)==null||c.call(s,g))))}}}for(var w=Array.from(this._activePairs.keys()),p=0;p<w.length;p+=1){var C=w[p];if(!m.has(C)){var T=this._activePairs.get(C);(u=(l=T[0].Config.collisions)?.onCollisionExit)==null||u.call(l,T[1]),(f=(d=T[1].Config.collisions)?.onCollisionExit)==null||f.call(d,T[0])}}this._activePairs=m},e.prototype.queryPoint=function(e,t,n,r){r===void 0&&(r=0xffffffff);for(var i=[],a=0;a<e.length;a+=1){var o=e[a],s=o.Config.collisions;if(s?.Active&&(s.layer&r)!==0)for(var c=0;c<s.Boxes.length;c+=1){var l=s.Boxes[c];if(t>=l.XPos&&t<=l.X2Pos&&n>=l.YPos&&n<=l.Y2Pos){i.push(o);break}}}return i},e.prototype.queryRect=function(e,t,n){n===void 0&&(n=0xffffffff);for(var r=[],i=t.x+t.width,a=t.y+t.height,o=0;o<e.length;o+=1){var s=e[o],c=s.Config.collisions;if(c?.Active&&(c.layer&n)!==0)for(var l=0;l<c.Boxes.length;l+=1){var u=c.Boxes[l];if(u.XPos<=i&&u.X2Pos>=t.x&&u.YPos<=a&&u.Y2Pos>=t.y){r.push(s);break}}}return r},e.prototype.raycast=function(e,t,n,r,i,a,o){o===void 0&&(o=0xffffffff);var s=Math.hypot(r,i);if(s===0)return null;for(var c=r/s,l=i/s,u=null,d=0;d<e.length;d+=1){var f=e[d],p=f.Config.collisions;if(p?.Active&&(p.layer&o)!==0)for(var m=0;m<p.Boxes.length;m+=1){var h=p.Boxes[m],g=this.rayIntersectsAABB(t,n,c,l,h.XPos,h.YPos,h.X2Pos,h.Y2Pos);g!==null&&g>=0&&g<=a&&(!u||g<u.distance)&&(u={element:f,distance:g,x:t+c*g,y:n+l*g})}}return u},e.prototype.rayIntersectsAABB=function(e,t,n,r,i,a,o,s){var c=-1/0,l=1/0;if(n!==0){var u=(i-e)/n,d=(o-e)/n;c=Math.max(c,Math.min(u,d)),l=Math.min(l,Math.max(u,d))}else if(e<i||e>o)return null;if(r!==0){var f=(a-t)/r,p=(s-t)/r;c=Math.max(c,Math.min(f,p)),l=Math.min(l,Math.max(f,p))}else if(t<a||t>s)return null;return l>=Math.max(0,c)?c>=0?c:0:null},e.prototype.moveAndSlide=function(e,t,n,r,i){i===void 0&&(i={});var a=e.Config.pos??(e.Config.pos={x:0,y:0}),o=e.Config.collisions,s=i.velocity?.vx??0,c=i.velocity?.vy??0,l=Math.max(0,Math.min(1,i.bounce??0)),u={x:a.x,y:a.y,vx:s,vy:c,onFloor:!1,onCeiling:!1,onWallLeft:!1,onWallRight:!1,colliders:[]};if(!o?.Active||o.Boxes.length===0)return a.x+=n,a.y+=r,u.x=a.x,u.y=a.y,u;for(var d=i.solidMask??o.mask,f=[],p=0;p<t.length;p+=1){var m=t[p];if(m!==e){var h=m.Config.collisions;h?.Active&&h.Boxes.length>0&&(h.layer&d)!==0&&f.push(m)}}for(var g=1/0,p=0;p<o.Boxes.length;p+=1){var _=o.Boxes[p];_.Width>0&&(g=Math.min(g,_.Width)),_.Height>0&&(g=Math.min(g,_.Height))}for(var v=Number.isFinite(g)?Math.max(1,g*.5):Math.max(Math.abs(n),Math.abs(r),1),y=Math.max(1,Math.ceil(Math.max(Math.abs(n),Math.abs(r))/v)),b=n/y,x=r/y,S=new Set,C=function(e){S.has(e)||(S.add(e),u.colliders.push(e))},w=0;w<y;w+=1){if(b!==0){a.x+=b;var T=this.resolveSlopes(o.Boxes,f,a,C,`x`,b);T.snapped&&(u.onFloor=!0);var E=this.resolveAxis(o.Boxes,f,a,`x`,b,C)||T.wall;E&&(b>0?u.onWallRight=!0:u.onWallLeft=!0,s=l>0?-s*l:0,b=l>0?-b*l:0)}if(x!==0){if(a.y+=x,x>0&&this.resolveSlopes(o.Boxes,f,a,C,`y`,x).snapped)u.onFloor=!0,x=c=0;else{var E=this.resolveAxis(o.Boxes,f,a,`y`,x,C);E&&(x>0?u.onFloor=!0:u.onCeiling=!0,c=l>0?-c*l:0,x=l>0?-x*l:0)}}}if(!u.onFloor&&!u.onCeiling&&r>=0&&n!==0){var D=Math.abs(n)+2;this.snapDownToSlope(o.Boxes,f,a,D,C)&&(u.onFloor=!0,c=0)}return i.velocity&&(i.velocity.vx=s,i.velocity.vy=c),u.x=a.x,u.y=a.y,u.vx=s,u.vy=c,u},e.prototype.resolveAxis=function(e,t,n,r,i,a){for(var o=!1,s=0;s<t.length;s+=1)for(var c=t[s],l=c.Config.collisions.Boxes,u=0;u<e.length;u+=1)for(var d=e[u],f=0;f<l.length;f+=1){var p=l[f];p.Slope||p.OneWay&&(r!==`y`||i<=0||d.Y2Pos-i>p.YPos+.5)||d.XPos<p.X2Pos&&d.X2Pos>p.XPos&&d.YPos<p.Y2Pos&&d.Y2Pos>p.YPos&&(o=!0,a(c),r===`x`?n.x+=i>0?p.XPos-d.X2Pos:p.X2Pos-d.XPos:n.y+=i>0?p.YPos-d.Y2Pos:p.Y2Pos-d.YPos)}return o},e.prototype.resolveSlopes=function(e,t,n,r,i,a){i===void 0&&(i=`y`),a===void 0&&(a=0);for(var o=!1,s=!1,c=0;c<t.length;c+=1)for(var l=t[c],u=l.Config.collisions.Boxes,d=0;d<e.length;d+=1)for(var f=e[d],p=0;p<u.length;p+=1){var m=u[p];if(!(!m.Slope||m.Width<=0)&&!(f.X2Pos<=m.XPos||f.XPos>=m.X2Pos||f.Y2Pos<=m.YPos||f.YPos>=m.Y2Pos)){var h=this.slopeSurfaceY(m,f.XPos,f.X2Pos),g=f.Y2Pos-h;g<=0||(i===`x`&&g>Math.abs(a)*(m.Height/m.Width)+4?(s=!0,r(l),m.Slope===`right`?n.x+=m.X2Pos-f.XPos:n.x+=m.XPos-f.X2Pos):(n.y-=g,o=!0,r(l)))}}return{snapped:o,wall:s}},e.prototype.slopeSurfaceY=function(e,t,n){var r=((e.Slope===`right`?Math.min(n,e.X2Pos):Math.max(t,e.XPos))-e.XPos)/e.Width,i=Math.min(1,Math.max(0,e.Slope===`right`?r:1-r));return e.Y2Pos-i*e.Height},e.prototype.snapDownToSlope=function(e,t,n,r,i){for(var a=1/0,o=null,s=0;s<t.length;s+=1)for(var c=t[s],l=c.Config.collisions.Boxes,u=0;u<e.length;u+=1)for(var d=e[u],f=0;f<l.length;f+=1){var p=l[f];if(!(!p.Slope||p.Width<=0)&&!(d.X2Pos<=p.XPos||d.XPos>=p.X2Pos)){var m=this.slopeSurfaceY(p,d.XPos,d.X2Pos)-d.Y2Pos;m>=0&&m<=r&&m<a&&(a=m,o=c)}}return o&&a>0&&(n.y+=a),o&&i(o),o!==null},e}(),S=function(){function e(e){e===void 0&&(e={}),this.impulseVx=0,this.impulseVy=0,this.impulseDamping=10,this.vx=e.vx??0,this.vy=e.vy??0,this.gravityX=e.gravityX??0,this.gravityY=e.gravityY??0,this.frictionX=e.frictionX??0,this.frictionY=e.frictionY??0,this.bounce=e.bounce??0,this.maxSpeedX=e.maxSpeedX,this.maxSpeedY=e.maxSpeedY,this.solidMask=e.solidMask}return e.prototype.step=function(e,t,n,r){if(r===void 0&&(r=new x),this.vx+=this.gravityX*n,this.vy+=this.gravityY*n,this.frictionX>0&&this.vx!==0){var i=this.frictionX*n;this.vx=Math.abs(this.vx)<=i?0:this.vx-Math.sign(this.vx)*i}if(this.frictionY>0&&this.vy!==0){var i=this.frictionY*n;this.vy=Math.abs(this.vy)<=i?0:this.vy-Math.sign(this.vy)*i}this.maxSpeedX!==void 0&&(this.vx=Math.max(-this.maxSpeedX,Math.min(this.maxSpeedX,this.vx))),this.maxSpeedY!==void 0&&(this.vy=Math.max(-this.maxSpeedY,Math.min(this.maxSpeedY,this.vy)));var a=r.moveAndSlide(e,t,(this.vx+this.impulseVx)*n,(this.vy+this.impulseVy)*n,{solidMask:this.solidMask,bounce:this.bounce,velocity:this});return this.decayImpulse(n),a},e.prototype.applyImpulse=function(e,t){this.impulseVx+=e,this.impulseVy+=t},e.prototype.decayImpulse=function(e){var t=Math.exp(-Math.max(0,this.impulseDamping)*e);this.impulseVx=Math.abs(this.impulseVx*t)<.5?0:this.impulseVx*t,this.impulseVy=Math.abs(this.impulseVy*t)<.5?0:this.impulseVy*t},e.prototype.stepTopDown=function(e,t,n,r,i,a){a===void 0&&(a=new x),this.vx=r,this.vy=i;var o=(this.vx+this.impulseVx)*n,s=(this.vy+this.impulseVy)*n,c=a.moveAndSlide(e,t,o,s,{solidMask:this.solidMask,bounce:this.bounce});return this.decayImpulse(n),c},e}(),C=`#version 300 es
precision mediump float;
layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_uv;
layout(location = 2) in vec4 a_color;
uniform vec2 u_resolution;
out vec2 v_uv;
out vec4 v_color;
void main() {
  vec2 clip = (a_pos / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
  v_color = a_color;
}`,w=`#version 300 es
precision mediump float;
in vec2 v_uv;
in vec4 v_color;
uniform sampler2D u_tex;
uniform float u_useTex;
out vec4 outColor;
void main() {
  vec4 texColor = u_useTex > 0.5 ? texture(u_tex, v_uv) : vec4(1.0);
  outColor = texColor * v_color;
}`,T=8,E=6;function D(e,t){if(t===void 0&&(t=1),typeof e==`string`&&e.startsWith(`#`)){var n=e.slice(1);if(n.length===3){var r=parseInt(n[0]+n[0],16)/255,i=parseInt(n[1]+n[1],16)/255,a=parseInt(n[2]+n[2],16)/255;return[r,i,a,t]}if(n.length===6){var r=parseInt(n.slice(0,2),16)/255,i=parseInt(n.slice(2,4),16)/255,a=parseInt(n.slice(4,6),16)/255;return[r,i,a,t]}}return[1,1,1,t]}var O=function(){function e(e,t,n,r){r===void 0&&(r=2048),this._quadCount=0,this._currentTexture=null,this._currentUseTex=!1,this._currentBlend=`normal`,this._textures=new Map,this._postProcess={vignette:0,glow:0,tint:`#ffffff`},this._gl=e,this._maxQuads=r,this._width=t,this._height=n,this._buffer=new Float32Array(r*E*T);var i=this.compileShader(e.VERTEX_SHADER,C),a=this.compileShader(e.FRAGMENT_SHADER,w),o=e.createProgram();if(!o)throw Error(`Failed to create WebGL2 program.`);if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(`WebGL2 link error: ${e.getProgramInfoLog(o)??`unknown`}`);e.deleteShader(i),e.deleteShader(a),this._program=o,this._uResolution=e.getUniformLocation(o,`u_resolution`),this._uTex=e.getUniformLocation(o,`u_tex`),this._uUseTex=e.getUniformLocation(o,`u_useTex`);var s=e.createVertexArray(),c=e.createBuffer();if(!s||!c)throw Error(`Failed to allocate WebGL2 buffers.`);this._vao=s,this._vbo=c,e.bindVertexArray(s),e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,this._buffer.byteLength,e.DYNAMIC_DRAW);var l=T*4;e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,l,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,l,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.FLOAT,!1,l,16),e.enable(e.BLEND),this.applyBlendMode(`normal`)}return e.tryCreate=function(t,n,r){try{var i=t.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!1});return!i||typeof i.createProgram!=`function`?null:new e(i,n,r)}catch{return null}},e.prototype.compileShader=function(e,t){var n=this._gl.createShader(e);if(!n)throw Error(`Failed to create WebGL2 shader.`);if(this._gl.shaderSource(n,t),this._gl.compileShader(n),!this._gl.getShaderParameter(n,this._gl.COMPILE_STATUS))throw Error(`WebGL2 shader error: ${this._gl.getShaderInfoLog(n)??`unknown`}`);return n},e.prototype.resize=function(e,t){this._width=e,this._height=t},e.prototype.clear=function(e){e===void 0&&(e=`#000000`);var t=D(e,1),n=t[0],r=t[1],i=t[2],a=t[3];this._gl.viewport(0,0,this._gl.drawingBufferWidth,this._gl.drawingBufferHeight),this._gl.clearColor(n,r,i,a),this._gl.clear(this._gl.COLOR_BUFFER_BIT)},e.prototype.setBlendMode=function(e){e!==this._currentBlend&&(this.flush(),this._currentBlend=e,this.applyBlendMode(e))},e.prototype.applyBlendMode=function(e){var t=this._gl;e===`additive`?t.blendFunc(t.SRC_ALPHA,t.ONE):e===`multiply`?t.blendFunc(t.DST_COLOR,t.ONE_MINUS_SRC_ALPHA):t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA)},e.prototype.drawRect=function(e,t,n,r,i,a){a===void 0&&(a=1),(this._currentUseTex||this._quadCount>=this._maxQuads)&&this.flush(),this._currentUseTex=!1,this._currentTexture=null;var o=D(i,a),s=o[0],c=o[1],l=o[2],u=o[3];this.pushQuad(e,t,e+n,t+r,0,0,0,0,s,c,l,u)},e.prototype.drawImageQuad=function(e,t,n,r,i,a,o,s,c,l,u){l===void 0&&(l=1),u===void 0&&(u=`#ffffff`);var d=this.getOrCreateTexture(e);(!this._currentUseTex||this._currentTexture!==d||this._quadCount>=this._maxQuads)&&this.flush(),this._currentUseTex=!0,this._currentTexture=d;var f=Math.max(1,e.width),p=Math.max(1,e.height),m=t/f,h=n/p,g=(t+r)/f,_=(n+i)/p,v=D(u,l),y=v[0],b=v[1],x=v[2],S=v[3];this.pushQuad(a,o,a+s,o+c,m,h,g,_,y,b,x,S)},e.prototype.uploadTexture=function(e){var t=this.getOrCreateTexture(e);this._gl.bindTexture(this._gl.TEXTURE_2D,t),this._gl.texImage2D(this._gl.TEXTURE_2D,0,this._gl.RGBA,this._gl.RGBA,this._gl.UNSIGNED_BYTE,e)},e.prototype.getOrCreateTexture=function(e){var t=this._textures.get(e);if(t)return t;var n=this._gl;return t=n.createTexture(),n.bindTexture(n.TEXTURE_2D,t),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),this._textures.set(e,t),t},e.prototype.pushQuad=function(e,t,n,r,i,a,o,s,c,l,u,d){var f=this._quadCount*E*T,p=this._buffer;p[f++]=e,p[f++]=t,p[f++]=i,p[f++]=a,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=n,p[f++]=t,p[f++]=o,p[f++]=a,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=n,p[f++]=r,p[f++]=o,p[f++]=s,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=e,p[f++]=t,p[f++]=i,p[f++]=a,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=n,p[f++]=r,p[f++]=o,p[f++]=s,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=e,p[f++]=r,p[f++]=i,p[f++]=s,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,this._quadCount+=1},e.prototype.flush=function(){if(this._quadCount!==0){var e=this._gl;e.useProgram(this._program),e.uniform2f(this._uResolution,this._width,this._height),e.uniform1f(this._uUseTex,+!!this._currentUseTex),this._currentUseTex&&this._currentTexture&&(e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this._currentTexture),e.uniform1i(this._uTex,0)),e.bindVertexArray(this._vao),e.bindBuffer(e.ARRAY_BUFFER,this._vbo);var t=this._quadCount*E;e.bufferSubData(e.ARRAY_BUFFER,0,this._buffer.subarray(0,t*T)),e.drawArrays(e.TRIANGLES,0,t),this._quadCount=0}},e.prototype.setPostProcess=function(e){this._postProcess={vignette:Math.min(1,Math.max(0,e.vignette??0)),glow:Math.min(1,Math.max(0,e.glow??0)),tint:e.tint??`#ffffff`}},Object.defineProperty(e.prototype,"PostProcess",{get:function(){return d({},this._postProcess)},enumerable:!1,configurable:!0}),e.prototype.dispose=function(){for(var e=this._gl,t=Array.from(this._textures.values()),n=0;n<t.length;n+=1)e.deleteTexture(t[n]);this._textures.clear(),e.deleteBuffer(this._vbo),e.deleteVertexArray(this._vao),e.deleteProgram(this._program)},e}(),k={showCollisions:!1,showPerfStats:!1,fps:60,width:360,height:270};function A(e,t,n,r){return n===void 0&&(n=0),r===void 0&&(r={tileWidth:64,tileHeight:32}),{x:(e-t)*(r.tileWidth/2),y:(e+t)*(r.tileHeight/2)-n}}var j=function(){function e(e,t,n){n===void 0&&(n=k),this._native=null,this._overlayCanvas=null,this._glRenderer=null,this._activeRenderer=`canvas2d`,this._postProcess={vignette:0,glow:0,tint:`#ffffff`},this._resizeParticipants=new Set,this._id=Math.round(Math.random()*1e3),this._config=d(d({},k),n),this._canvas=null,this._canvas2DCtx=null,this._logger=t,this._sprites=e,this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio?window.devicePixelRatio:1),this._logger.debug(`GameViewport id#${this._id} created`)}return Object.defineProperty(e.prototype,"NativeSurface",{get:function(){return this._native},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"DevicePixelRatio",{get:function(){return this._dpr},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Canvas",{get:function(){return this._canvas},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveRenderer",{get:function(){return this._activeRenderer},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"WebGL2",{get:function(){return this._glRenderer},enumerable:!1,configurable:!0}),e.prototype.onResize=function(e){var t=this;return this._resizeParticipants.add(e),function(){return t._resizeParticipants.delete(e)}},e.prototype.resize=function(e,t){var n,r,i,a;if(![e,t].every(Number.isFinite)||e<=0||t<=0)throw Error(`Viewport dimensions must be positive finite numbers.`);var o=Array.from(this._resizeParticipants,function(n){return n({width:e,height:t})});this._config.width=e,this._config.height=t,this._canvas&&this._activeRenderer!==`external`&&(this._canvas.width=Math.round(e*this._dpr),this._canvas.height=Math.round(t*this._dpr)),this._overlayCanvas&&(this._overlayCanvas.width=Math.round(e*this._dpr),this._overlayCanvas.height=Math.round(t*this._dpr)),(n=this._native)==null||n.resize(e,t,this._dpr),(r=this._glRenderer)==null||r.resize(e,t),(a=(i=this._canvas2DCtx)?.setTransform)==null||a.call(i,this._dpr,0,0,this._dpr,0,0);for(var s=0,c=o;s<c.length;s++)(0,c[s])()},e.prototype.attachCanvas=function(e){var t;if(this._config.renderer===`external`){if(this.detachCanvas(),this._canvas=e,this._activeRenderer=`external`,this._config.native2D){if(this._config.present2D)throw Error(`Choose one external presenter.`);this._native=this._config.native2D(e),this._native.resize(this._config.width??360,this._config.height??270,this._dpr),this._canvas2DCtx=this._native.context}else if(this._config.present2D){var n=e.ownerDocument.createElement(`canvas`);n.width=Math.round((this._config.width??360)*this._dpr),n.height=Math.round((this._config.height??270)*this._dpr);var r=n.getContext(`2d`);if(!r)throw Error(`Cannot create compatibility drawing context.`);r.setTransform(this._dpr,0,0,this._dpr,0,0),this._overlayCanvas=n,this._canvas2DCtx=r}}else{this._canvas=e;var i=this._config.width??(e.width||360),a=this._config.height??(e.height||270);if(this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio?window.devicePixelRatio:1),e.width=Math.round(i*this._dpr),e.height=Math.round(a*this._dpr),(t=this._glRenderer)==null||t.dispose(),this._glRenderer=null,this._overlayCanvas=null,this._activeRenderer=`canvas2d`,this._config.renderer===`webgl2`){var o=O.tryCreate(e,i,a);if(o){if(this._glRenderer=o,this._activeRenderer=`webgl2`,typeof document<`u`){var s=document.createElement(`canvas`);s.width=e.width,s.height=e.height,this._overlayCanvas=s,this._canvas2DCtx=s.getContext(`2d`)}}else this._logger.warn(`WebGL2 requested but unavailable; falling back to Canvas 2D.`)}this._activeRenderer===`canvas2d`&&(this._canvas2DCtx=e.getContext(`2d`)),this._canvas2DCtx&&typeof this._canvas2DCtx.setTransform==`function`&&this._canvas2DCtx.setTransform(this._dpr,0,0,this._dpr,0,0),this._logger.debug(`Canvas attached to GameViewport id#${this._id} (${this._activeRenderer})`)}},e.prototype.detachCanvas=function(){var e,t;(e=this._native)==null||e.dispose(),this._native=null,(t=this._glRenderer)==null||t.dispose(),this._glRenderer=null,this._overlayCanvas=null,this._activeRenderer=`canvas2d`,this._canvas=null,this._canvas2DCtx=null,this._logger.debug(`Canvas detached from GameViewport id#${this._id}`)},Object.defineProperty(e.prototype,"Canvas2DContext",{get:function(){if(this._activeRenderer===`external`&&!this._canvas2DCtx)throw Error(`External renderer owns the canvas context.`);if(this._canvas&&!this._canvas2DCtx&&(this._canvas2DCtx=this._canvas.getContext(`2d`)),!this._canvas2DCtx)throw Error(`Canvas context being accessed but is not available.`);return this._canvas2DCtx},enumerable:!1,configurable:!0}),e.prototype.clear=function(){var e=this._config.width||0,t=this._config.height||0;if(this._glRenderer){var n=typeof this._config.bgColor==`string`?this._config.bgColor:`#000000`;this._glRenderer.clear(n),this._canvas2DCtx&&(typeof this._canvas2DCtx.setTransform==`function`&&this._canvas2DCtx.setTransform(this._dpr,0,0,this._dpr,0,0),this._canvas2DCtx.clearRect(0,0,e,t))}else{var r=this.Canvas2DContext;typeof r.setTransform==`function`&&r.setTransform(this._dpr,0,0,this._dpr,0,0),r.clearRect(0,0,e,t),r.fillStyle=this._config.bgColor||`blue`,r.fillRect(0,0,e,t)}},e.prototype.setBlendMode=function(e){if(this._glRenderer)this._glRenderer.setBlendMode(e);else{var t=this.Canvas2DContext;t.globalCompositeOperation=e===`additive`?`lighter`:e===`multiply`?`multiply`:`source-over`}},e.prototype.drawRect=function(e,t,n,r,i,a,o){if(o===void 0&&(o=1),this._glRenderer)this._glRenderer.drawRect(e,t,n,r,i),a&&this._canvas2DCtx&&(this._canvas2DCtx.strokeStyle=a,this._canvas2DCtx.lineWidth=o,this._canvas2DCtx.strokeRect(e,t,n,r));else{var s=this.Canvas2DContext;s.fillStyle=i,s.fillRect(e,t,n,r),a&&(s.strokeStyle=a,s.lineWidth=o,s.strokeRect(e,t,n,r))}},e.prototype.drawCircle=function(e,t,n,r,i,a){a===void 0&&(a=1);var o=this.Canvas2DContext;o.beginPath(),o.arc(e,t,n,0,Math.PI*2),o.fillStyle=r,o.fill(),i&&(o.strokeStyle=i,o.lineWidth=a,o.stroke())},e.prototype.drawLine=function(e,t,n,r,i,a){a===void 0&&(a=1);var o=this.Canvas2DContext;o.beginPath(),o.moveTo(e,t),o.lineTo(n,r),o.strokeStyle=i,o.lineWidth=a,o.stroke()},e.prototype.setPostProcess=function(e){var t;this._postProcess={vignette:Math.min(1,Math.max(0,e.vignette??0)),glow:Math.min(1,Math.max(0,e.glow??0)),tint:e.tint??`#ffffff`},(t=this._glRenderer)==null||t.setPostProcess(this._postProcess)},Object.defineProperty(e.prototype,"PostProcess",{get:function(){return d({},this._postProcess)},enumerable:!1,configurable:!0}),e.prototype.flush=function(){var e,t;if(this._native)this._native.flush(this.PostProcess);else if(!this._glRenderer){if(this._postProcess.vignette>0&&this._canvas2DCtx&&typeof this._canvas2DCtx.createRadialGradient==`function`){var n=this._config.width||360,r=this._config.height||270,i=this._canvas2DCtx;i.save();var a=i.createRadialGradient(n/2,r/2,Math.min(n,r)*.25,n/2,r/2,Math.max(n,r)*.72);a.addColorStop(0,`rgba(0,0,0,0)`),a.addColorStop(1,`rgba(0,0,0,${this._postProcess.vignette*.85})`),i.fillStyle=a,i.fillRect(0,0,n,r),i.restore()}this._activeRenderer===`external`&&this._overlayCanvas&&this._canvas&&((t=(e=this._config).present2D)==null||t.call(e,this._overlayCanvas,this._canvas))}else if(this._glRenderer.flush(),this._overlayCanvas){var n=this._config.width||360,r=this._config.height||270;this._glRenderer.setBlendMode(`normal`),this._glRenderer.uploadTexture(this._overlayCanvas),this._glRenderer.drawImageQuad(this._overlayCanvas,0,0,this._overlayCanvas.width,this._overlayCanvas.height,0,0,n,r),this._glRenderer.flush()}},e.prototype.beginCamera=function(e){var t=this.Canvas2DContext;t.save(),t.translate(e.viewportWidth/2,e.viewportHeight/2),t.scale(e.zoom,e.zoom),e.rotation!==0&&t.rotate(e.rotation),t.translate(-(e.x+e.ShakeOffset.x),-(e.y+e.ShakeOffset.y))},e.prototype.endCamera=function(){this.Canvas2DContext.restore()},Object.defineProperty(e.prototype,"PagePosition",{get:function(){var e=this._canvas?.getBoundingClientRect();return{left:e?.left||0,top:e?.top||0,width:e?.width||this._config.width||0,height:e?.height||this._config.height||0}},enumerable:!1,configurable:!0}),e.prototype.clientToLogical=function(e,t){var n=this.PagePosition,r=this._config.width||1,i=this._config.height||1,a=n.width>0?r/n.width:1,o=n.height>0?i/n.height:1;return{x:(e-n.left)*a,y:(t-n.top)*o}},e.prototype.drawElement=function(e,t){var n=this.Canvas2DContext,r=t??e.getWorldPosition(),i=e.Config.rotation??0,a=e.Config.flipX??!1,o=e.Config.flipY??!1,s=e.Config.alpha??1,c=i!==0||a||o||s!==1,l=e.Config.sprite;if(l){c&&typeof n.save==`function`&&(n.save(),n.globalAlpha*=s,n.translate(r.x,r.y),i!==0&&n.rotate(i),a||o)&&n.scale(a?-1:1,o?-1:1);var u=c?0:r.x,d=c?0:r.y;if(this._sprites.hasSprite(l)){var f=this._sprites.getSprite(l),p=this._sprites.getSource(f.source);if(p){var m=f.spriteCoordinates,h=m.x,g=m.y,_=m.width,v=m.height,y=e.Config.spriteScale??1,b=(f.scale??1)*y,x=u+f.renderOffset.x*y,S=d+f.renderOffset.y*y;n.drawImage(p,h,g,_,v,x,S,_*b,v*b)}}else{var p=this._sprites.getSource(l);p&&n.drawImage(p,u,d)}c&&typeof n.restore==`function`&&n.restore()}if(this._config.showCollisions&&e.Config.collisions?.Active)for(var C=0,w=e.Config.collisions.Boxes;C<w.length;C++){var T=w[C];n.beginPath(),n.strokeStyle=T.Color,n.rect(T.XPos,T.YPos,T.Width,T.Height),n.stroke()}},e.prototype.drawText=function(e,t,n){var r=this.Canvas2DContext;t||={x:0,y:0};var i=n.style||`normal`,a=n.variant||`normal`,o=n.weight||`normal`,s=n.size||`10px`,c=n.family||`Arial`,l=n.color||`#000`;r.font=`${i} ${a} ${o} ${s} ${c}`,r.textBaseline=`top`,r.fillStyle=l,r.fillText(e,t.x,t.y),n.stroke_width&&(r.strokeStyle=n.stroke_color||`#fff`,r.lineWidth=n.stroke_width,r.strokeText(e,t.x,t.y))},e.prototype.applyFontString=function(e){var t=e.style||`normal`,n=e.variant||`normal`,r=e.weight||`normal`,i=e.size||`10px`,a=e.family||`Arial`;this._canvas2DCtx&&(this._canvas2DCtx.font=`${t} ${n} ${r} ${i} ${a}`);var o=parseFloat(i);return Number.isFinite(o)&&o>0?o:10},e.prototype.measureLineWidth=function(e,t){return this._canvas2DCtx&&typeof this._canvas2DCtx.measureText==`function`?this._canvas2DCtx.measureText(e).width:e.length*t*.6},e.prototype.measureText=function(e,t,n,r){r===void 0&&(r={});for(var i=this.applyFontString(t),a=r.lineHeight??Math.ceil(i*1.25),o=r.wrap!==!1&&n!==void 0&&n>0,s=e.split(`
`),c=[],l=0,u=s;l<u.length;l++){var d=u[l];if(!o)c.push(d);else if(d===``)c.push(``);else{for(var f=d.split(/\s+/),p=``,m=0,h=f;m<h.length;m++){var g=h[m],_=p?`${p} ${g}`:g;p&&this.measureLineWidth(_,i)>n?(c.push(p),p=g):p=_}p&&c.push(p)}}for(var v=0,y=0,b=c;y<b.length;y++){var x=b[y];v=Math.max(v,this.measureLineWidth(x,i))}return{width:v,height:c.length*a,lines:c,lineHeight:a}},e.prototype.drawTextBlock=function(e,t,n,r){r===void 0&&(r={});var i=this.Canvas2DContext,a=this.measureText(e,n,t.width,r),o=this.applyFontString(n),s=r.align??`left`,c=r.valign??`top`,l=t.y;c===`middle`?l=t.y+(t.height-a.height)/2:c===`bottom`&&(l=t.y+t.height-a.height),i.textBaseline=`top`,i.fillStyle=n.color||`#000`;for(var u=0;u<a.lines.length;u+=1){var d=a.lines[u],f=this.measureLineWidth(d,o),p=t.x;s===`center`?p=t.x+(t.width-f)/2:s===`right`&&(p=t.x+t.width-f);var m=l+u*a.lineHeight;i.fillText(d,p,m),n.stroke_width&&(i.strokeStyle=n.stroke_color||`#fff`,i.lineWidth=n.stroke_width,i.strokeText(d,p,m))}},e}(),M={source:``,spriteCoordinates:{x:0,y:0,width:20,height:20},renderOffset:{x:0,y:0},scale:1},N=function(){function e(e){this._cacheBustToken=null,this._cacheBustParam=`v`,this.sources=Object.create(null),this.sprites=Object.create(null),this._logger=e,this._loadPromises=Object.create(null)}return e.prototype.setCacheBust=function(e,t){t===void 0&&(t=`v`),this._cacheBustToken=e,this._cacheBustParam=t},e.prototype.addSource=function(e,t,n){var r=this;n===void 0&&(n={});var i=c(t,n.cacheBust===!1?null:n.cacheBust??this._cacheBustToken,n.cacheBustParam??this._cacheBustParam);if(typeof Image>`u`){var a={path:i,image:null,state:`error`,error:`Image constructor is not available in this environment.`};return this.sources[e]=a,this._loadPromises[e]=Promise.reject(Error(a.error)),this._logger.warn(`Sprite source '${e}' could not load: Image API unavailable.`),a}var o=new Image,s={path:i,image:o,state:`loading`};return this.sources[e]=s,this._loadPromises[e]=new Promise(function(t,n){o.onload=function(){s.state=`ready`,r._logger.debug(`Sprite image source '${e}' is ready.`),t()},o.onerror=function(){var t=`Failed to load sprite image source '${e}' from '${i}'.`;s.state=`error`,s.error=t,r._logger.warn(t),n(Error(t))},o.src=i,o.complete&&o.naturalWidth>0&&(s.state=`ready`,t())}),this._logger.debug(`Added Sprite image source '${e}'.`),s},e.prototype.getSource=function(e){var t=this.sources[e];return!t||!t.image?null:t.state===`ready`||t.image.complete&&t.image.naturalWidth>0?t.image:null},e.prototype.hasSource=function(e){return!!this.sources[e]},e.prototype.getSourceState=function(e){if(!this.sources[e])throw Error(`Sprite source ID '${e}' does not exist.`);return this.sources[e].state},e.prototype.preload=function(e){return f(this,void 0,void 0,function(){return p(this,function(t){switch(t.label){case 0:if(e!==void 0){if(!this._loadPromises[e])throw Error(`Sprite source ID '${e}' does not exist.`);return[2,this._loadPromises[e]]}return[4,Promise.all(Object.values(this._loadPromises))];case 1:return t.sent(),[2]}})})},e.prototype.addSprite=function(e,t,n){if(!this.sources[t])throw Error(`Sprite source ID '${t}' does not exist`);this.sprites[e]=d(d({},M),n),this._logger.debug(`Generated new Sprite ID#'${e}'.`)},e.prototype.hasSprite=function(e){return!!this.sprites[e]},e.prototype.getSprite=function(e){if(!this.sprites[e])throw Error(`Sprite '${e}' does not exist.`);return this.sprites[e]},e.prototype.removeSprite=function(e){return this.sprites[e]?(delete this.sprites[e],!0):!1},e.prototype.unload=function(e){if(!this.sources[e])return!1;delete this.sources[e],delete this._loadPromises[e];for(var t=Object.keys(this.sprites),n=0;n<t.length;n+=1){var r=t[n];this.sprites[r].source===e&&delete this.sprites[r]}return this._logger.debug(`Unloaded Sprite source '${e}'.`),!0},e.prototype.unloadAll=function(){this.sources=Object.create(null),this.sprites=Object.create(null),this._loadPromises=Object.create(null)},e}(),ee=function(){function e(e){this._elements=Object.create(null),this._elementIndex=[],this._logger=e}return e.prototype.add=function(e){var t=this,n=e.Config.name;if(this._elements[n])throw Error(`Element '${n}' already exists`);this._elements[n]=e,this._elementIndex.push(e),e.setWorldPositionResolver(function(e){return t.getWorldPosition(e)}),this._logger.debug(`Added GameElement '${n}' to manager.`)},e.prototype.has=function(e){return!!this._elements[e]},e.prototype.get=function(e){if(!this._elements[e])throw Error(`Element ${e} not found`);return this._elements[e]},e.prototype.remove=function(e){var t=this._elements[e];return t?(delete this._elements[e],this._elementIndex=this._elementIndex.filter(function(e){return e!==t}),t.setWorldPositionResolver(null),this._logger.debug(`Removed GameElement '${e}' from manager.`),!0):!1},e.prototype.clear=function(){for(var e=0;e<this._elementIndex.length;e+=1)this._elementIndex[e].setWorldPositionResolver(null);this._elements=Object.create(null),this._elementIndex=[],this._logger.debug(`Cleared all GameElements from manager.`)},Object.defineProperty(e.prototype,"All",{get:function(){return this._elementIndex},enumerable:!1,configurable:!0}),e.prototype.getWorldPosition=function(e){for(var t=typeof e==`string`?this.get(e):e,n=0,r=0,i=new Set;t;){var a=t.Config.name;if(i.has(a))throw Error(`Cyclic parent hierarchy detected at element '${a}'.`);i.add(a),n+=t.Config.pos?.x??0,r+=t.Config.pos?.y??0,t=t.Config.parent?this.get(t.Config.parent):void 0}return{x:n,y:r}},e.prototype.update=function(e,t){for(var n=0;n<this._elementIndex.length;n+=1)this._elementIndex[n].onUpdate&&typeof this._elementIndex[n].onUpdate==`function`&&this._elementIndex[n].onUpdate(e,t)},e.prototype.redraw=function(e,t){for(var n=0;n<this._elementIndex.length;n+=1)this._elementIndex[n].onDraw&&typeof this._elementIndex[n].onDraw==`function`&&this._elementIndex[n].onDraw(e,t)},e.prototype.redrawSorted=function(e,t){for(var n=m([],this._elementIndex,!0).sort(function(e,t){var n=(e.Config.zIndex??0)-(t.Config.zIndex??0);return n===0?(e.Config.pos?.y??0)-(t.Config.pos?.y??0):n}),r=0;r<n.length;r+=1)n[r].onDraw&&typeof n[r].onDraw==`function`&&n[r].onDraw(e,t)},e}(),te={family:`Arial`,size:`10px`,color:`black`,style:`normal`,variant:`normal`,weight:`normal`},ne=function(){function e(e){this._logger=e,this._fonts={},this.add(`default`)}return e.prototype.add=function(e,t){if(t===void 0&&(t={}),this._fonts[e])throw Error(`Font '${e}' already set`);this._fonts[e]=d(d({},te),t),this._logger.debug(`Added font '${e}'`)},e.prototype.get=function(e){if(!this._fonts[e])throw Error(`Font '${e}' not set`);return this._fonts[e]},e.prototype.has=function(e){return!!this._fonts[e]},e.prototype.remove=function(e){if(e==="default")return!1;var t=this.has(e);return delete this._fonts[e],t},e}(),P=function(){function e(){var e=this;this.status=`ready`,typeof Audio<`u`?(this.audio=new Audio,this.audio.onplay=function(){e.status=`playing`},this.audio.onplaying=function(){e.status=`playing`},this.audio.onwaiting=function(){e.status=`ready`},this.audio.onpause=function(){e.status===`playing`&&(e.status=`paused`)},this.audio.onended=function(){e.status=`ready`}):this.audio=null}return Object.defineProperty(e.prototype,"Status",{get:function(){return this.status},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Source",{get:function(){return this.audio?.src??``},set:function(e){this.audio&&(this.audio.src=e)},enumerable:!1,configurable:!0}),e.prototype.play=function(){return f(this,void 0,void 0,function(){return p(this,function(e){switch(e.label){case 0:if(typeof window>`u`||!this.audio)return[2,!1];e.label=1;case 1:return e.trys.push([1,3,,4]),[4,this.audio.play()];case 2:return e.sent(),this.status=`playing`,[2,!0];case 3:return e.sent(),this.status=`ready`,[2,!1];case 4:return[2]}})})},e.prototype.pause=function(){typeof window<`u`&&this.audio&&this.audio.pause()},e.prototype.stop=function(){if(typeof window<`u`&&this.audio){this.audio.pause();try{this.audio.currentTime=0}catch{}}this.status=`ready`},e.prototype.mute=function(){typeof window<`u`&&this.audio&&(this.audio.muted=!0)},e.prototype.unmute=function(){typeof window<`u`&&this.audio&&(this.audio.muted=!1)},e}(),re=function(){function e(e,t){t===void 0&&(t=10),this.activeMusicGain=null,this.cacheBustToken=null,this.cacheBustParam=`v`,this.logger=e,this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={},this.channels=[],this.buses={},this.activeWebSources=new Set,this.activeMusicSource=null,this.audioCtx=this.createAudioContext(),this.initBus(`master`,1),this.initBus(`sfx`,1),this.initBus(`music`,1),this.logger.info(`Initiating ${t} Audio Channels...`);for(var n=0;n<t;n+=1)this.channels[n]=new P,this.channels[n].mute()}return e.prototype.createAudioContext=function(){if(typeof window>`u`)return null;var e=window.AudioContext??window.webkitAudioContext??globalThis.AudioContext;if(typeof e!=`function`)return null;try{return new e}catch{return null}},e.prototype.initBus=function(e,t){var n=null;if(this.audioCtx&&typeof this.audioCtx.createGain==`function`){if(n=this.audioCtx.createGain(),n.gain.value=t,e===`master`)n.connect(this.audioCtx.destination);else{var r=this.buses.master?.gainNode;r?n.connect(r):n.connect(this.audioCtx.destination)}}this.buses[e]={volume:t,muted:!1,gainNode:n}},e.prototype.applyBusGain=function(e){var t=this.buses[e];if(t&&t.gainNode){var n=t.muted?0:t.volume;t.gainNode.gain.value=n,this.audioCtx&&typeof t.gainNode.gain.setValueAtTime==`function`&&t.gainNode.gain.setValueAtTime(n,this.audioCtx.currentTime)}},e.prototype.unlock=function(){return f(this,void 0,void 0,function(){return p(this,function(e){switch(e.label){case 0:if(!(this.audioCtx&&this.audioCtx.state===`suspended`&&typeof this.audioCtx.resume==`function`))return[3,4];e.label=1;case 1:return e.trys.push([1,3,,4]),[4,this.audioCtx.resume()];case 2:case 3:return e.sent(),[3,4];case 4:return[2]}})})},e.prototype.setBusVolume=function(e,t){var n=Math.min(1,Math.max(0,t));this.buses[e]?(this.buses[e].volume=n,this.applyBusGain(e)):this.initBus(e,n)},e.prototype.getBusVolume=function(e){return this.buses[e]?.volume??1},e.prototype.setBusMuted=function(e,t){this.buses[e]||this.initBus(e,1),this.buses[e].muted=t,this.applyBusGain(e)},e.prototype.isBusMuted=function(e){return!!this.buses[e]?.muted},e.prototype.getSourceState=function(e){if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);return this.sourceStates[e]??`idle`},e.prototype.getSourceRegistration=function(e){return this.sourceRegistrations[e]??null},e.prototype.getNextAvailableChannel=function(){var e=this.channels.findIndex(function(e){return e.Status===`ready`});if(e<0)throw Error(`Too much audio playing at once`);return e},e.prototype.setCacheBust=function(e,t,n){t===void 0&&(t=`v`),this.cacheBustToken=e,this.cacheBustParam=t,this.fetchCacheMode=n},e.prototype.addSource=function(e,t,n){if(n===void 0&&(n={}),this.sources[e])throw Error(`Sound source '${e}' already exists`);var r=c(t,n.cacheBust===!1?null:n.cacheBust??this.cacheBustToken,n.cacheBustParam??this.cacheBustParam);this.sources[e]=r,this.sourceRegistrations[e]=Object.freeze({url:r}),this.sourceStates[e]=`idle`,this.logger.debug(`Added sound '${e}' with source '${r}'`)},e.prototype.preload=function(e){return f(this,void 0,void 0,function(){var t,n,r,i,a,o,s,c,l,u,d;return p(this,function(f){switch(f.label){case 0:t=e===void 0?Object.keys(this.sources):[e],n=0,r=t,f.label=1;case 1:if(!(n<r.length))return[3,11];if(i=r[n],!(a=this.sources[i]))throw Error(`Sound source '${i}' does not exist`);if(this.buffers[i])return[3,10];if(!this.audioCtx||typeof fetch!=`function`)return this.sourceStates[i]=`ready`,[3,10];this.sourceStates[i]=`loading`,f.label=2;case 2:return f.trys.push([2,9,,10]),this.fetchCacheMode?[4,fetch(a,{cache:this.fetchCacheMode})]:[3,4];case 3:return s=f.sent(),[3,6];case 4:return[4,fetch(a)];case 5:s=f.sent(),f.label=6;case 6:return o=s,[4,o.arrayBuffer()];case 7:return c=f.sent(),l=this.buffers,u=i,[4,this.audioCtx.decodeAudioData(c)];case 8:return l[u]=f.sent(),this.sourceStates[i]=`ready`,[3,10];case 9:throw d=f.sent(),this.sourceStates[i]=`error`,this.logger.warn(`Failed to preload sound '${i}' from '${a}'.`),d;case 10:return n++,[3,1];case 11:return[2]}})})},e.prototype.play=function(e,t){return t===void 0&&(t={}),f(this,void 0,void 0,function(){var n,r,i,a,o,s,c,l,u=this;return p(this,function(d){switch(d.label){case 0:if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);return typeof window>`u`||(n=t.bus??`sfx`,this.buses[n]||this.initBus(n,1),this.buses.master?.muted||this.buses[n]?.muted)?[2,!1]:this.audioCtx&&this.buffers[e]?[4,this.unlock()]:[3,2];case 1:return d.sent(),r=this.audioCtx.createBufferSource(),r.buffer=this.buffers[e],r.loop=!!t.loop,t.rate!==void 0&&(r.playbackRate.value=t.rate),i=this.audioCtx.createGain(),i.gain.value=Math.min(1,Math.max(0,t.volume??1)),r.connect(i),a=this.buses[n].gainNode,o=a??this.audioCtx.destination,t.pan!==void 0&&typeof this.audioCtx.createStereoPanner==`function`?(s=this.audioCtx.createStereoPanner(),s.pan.value=Math.min(1,Math.max(-1,t.pan)),i.connect(s),s.connect(o)):i.connect(o),this.activeWebSources.add(r),r.onended=function(){u.activeWebSources.delete(r)},r.start(0),[2,!0];case 2:return this.buses.master?.muted||this.buses[n]?.muted?[2,!1]:(c=this.getNextAvailableChannel(),this.logger.debug(`Playing ${e} on channel#${c}`),this.channels[c].Source=this.sources[e],this.channels[c].unmute(),[4,this.channels[c].play()]);case 3:return(l=d.sent())||(this.channels[c].mute(),this.logger.warn(`Failed to play sound '${e}' on channel#${c}`)),[2,l]}})})},e.prototype.playMusic=function(e,t){return t===void 0&&(t={}),f(this,void 0,void 0,function(){var n,r,i,a=this;return p(this,function(o){switch(o.label){case 0:return this.stopMusic(),typeof window>`u`?[2,!1]:this.audioCtx&&this.buffers[e]?[4,this.unlock()]:[3,2];case 1:return o.sent(),n=this.audioCtx.createBufferSource(),n.buffer=this.buffers[e],n.loop=t.loop??!0,r=this.audioCtx.createGain(),r.gain.value=Math.min(1,Math.max(0,t.volume??1)),n.connect(r),(i=this.buses.music?.gainNode)?r.connect(i):r.connect(this.audioCtx.destination),this.activeMusicSource=n,this.activeMusicGain=r,this.activeWebSources.add(n),n.onended=function(){a.activeWebSources.delete(n),a.activeMusicSource===n&&(a.activeMusicSource=null)},n.start(0),[2,!0];case 2:return[2,this.play(e,d(d({},t),{bus:`music`}))]}})})},e.computeSpatialMix=function(e,t,n,r,i){n===void 0&&(n=600),r===void 0&&(r=1),i===void 0&&(i=n*.6);var a=e.x-t.x,o=e.y-t.y,s=Math.hypot(a,o);if(n<=0||s>=n)return{volume:0,pan:0};var c=Math.max(0,1-s/n),l=Math.min(1,Math.max(-1,a/Math.max(1,i)));return{volume:Math.min(1,Math.max(0,r*c)),pan:l}},e.prototype.playSpatial=function(t,n,r,i){return i===void 0&&(i={}),f(this,void 0,void 0,function(){var a,o;return p(this,function(s){if(!this.sources[t])throw Error(`Sound source '${t}' does not exist`);return a=i.maxDistance??600,(o=e.computeSpatialMix(n,r,a,i.volume??1,i.panRange??a*.6)).volume<=0?[2,!1]:[2,this.play(t,d(d({},i),{volume:o.volume,pan:o.pan}))]})})},e.prototype.crossfadeMusic=function(e,t,n){return t===void 0&&(t=1),n===void 0&&(n={}),f(this,void 0,void 0,function(){var r,i,a,o,s,c,l,u,d=this;return p(this,function(f){switch(f.label){case 0:return typeof window>`u`?[2,!1]:!this.audioCtx||!this.buffers[e]||t<=0?[2,this.playMusic(e,n)]:[4,this.unlock()];case 1:if(f.sent(),r=this.audioCtx.currentTime,i=Math.max(.02,t),a=this.activeMusicSource,o=this.activeMusicGain,a&&o)try{o.gain.setValueAtTime(o.gain.value,r),o.gain.linearRampToValueAtTime(0,r+i),a.stop(r+i+.02)}catch{}return s=this.audioCtx.createBufferSource(),s.buffer=this.buffers[e],s.loop=n.loop??!0,c=Math.min(1,Math.max(0,n.volume??1)),(l=this.audioCtx.createGain()).gain.setValueAtTime(0,r),l.gain.linearRampToValueAtTime(c,r+i),s.connect(l),u=this.buses.music?.gainNode,l.connect(u??this.audioCtx.destination),this.activeMusicSource=s,this.activeMusicGain=l,this.activeWebSources.add(s),s.onended=function(){d.activeWebSources.delete(s),d.activeMusicSource===s&&(d.activeMusicSource=null,d.activeMusicGain=null)},s.start(0),[2,!0]}})})},e.prototype.stopMusic=function(){if(this.activeMusicSource){try{this.activeMusicSource.stop()}catch{}this.activeWebSources.delete(this.activeMusicSource),this.activeMusicSource=null,this.activeMusicGain=null}},e.prototype.stopAll=function(){this.logger.info(`Stopping audio channels`),this.stopMusic();for(var e=Array.from(this.activeWebSources),t=0;t<e.length;t+=1)try{e[t].stop()}catch{}this.activeWebSources.clear();for(var n=0,r=this.channels;n<r.length;n++){var i=r[n];i.stop(),i.mute()}this.audioCtx&&typeof this.audioCtx.suspend==`function`&&this.audioCtx.state===`running`&&this.audioCtx.suspend().catch(function(){})},e.prototype.dispose=function(){this.stopAll(),this.audioCtx&&typeof this.audioCtx.close==`function`&&this.audioCtx.state!==`closed`&&this.audioCtx.close().catch(function(){}),this.audioCtx=null},e.prototype.reopen=function(){if(!this.audioCtx){var e=Object.entries(this.buses).map(function(e){var t=e[0],n=e[1];return{id:t,volume:n.volume,muted:n.muted}});if(this.audioCtx=this.createAudioContext(),this.audioCtx){this.buses={};for(var t=0,n=e.sort(function(e,t){return Number(t.id===`master`)-Number(e.id===`master`)});t<n.length;t++){var r=n[t],i=r.id,a=r.volume,o=r.muted;this.initBus(i,a),this.setBusMuted(i,o)}}}},e.prototype.unload=function(e){var t=!!this.sources[e];return delete this.sources[e],delete this.sourceRegistrations[e],delete this.sourceStates[e],delete this.buffers[e],t},e.prototype.unloadAll=function(){this.stopAll(),this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={}},e}(),ie;{let e=ie||={};e[e.warn=0]=`warn`,e[e.info=1]=`info`,e[e.debug=2]=`debug`}var ae=function(){function e(e,t){this.logLevel=t,this.gameId=e}return e.prototype.debug=function(e){this.logLevel==ie.debug&&console.log(`[GID${this.gameId}][DEBUG] ${e}`)},e.prototype.info=function(e){this.logLevel>=ie.info&&console.log(`[GID${this.gameId}][INFO] ${e}`)},e.prototype.warn=function(e){this.logLevel>=ie.warn&&console.log(`[GID${this.gameId}][WARN] ${e}`)},e}(),oe=function(){function e(){this._bindings=new Map,this._keysDown=new Set,this._mouseDown=new Set,this._gamepadDown=new Map,this._touches=new Map,this._prevActions=new Set,this._currActions=new Set,this._suppressed=!1,this._blockedKeys=new Set,this._blockedMouse=new Set,this._blockedGamepad=new Set,this._blockedAxes=new Set,this._blockedTouches=new Set}return e.prototype.isKeyBlocked=function(e){return this._suppressed||this._blockedKeys.has(e)},e.prototype.setSuppressed=function(e){if(e!==this._suppressed){if(e){for(var t=0,n=Array.from(this._keysDown);t<n.length;t++){var r=n[t];this._blockedKeys.add(r)}for(var i=0,a=Array.from(this._mouseDown);i<a.length;i++){var o=a[i];this._blockedMouse.add(o)}for(var s=0,c=Array.from(this._gamepadDown);s<c.length;s++)for(var l=c[s],u=l[0],d=l[1],f=0,p=Array.from(d);f<p.length;f++){var o=p[f];this._blockedGamepad.add(`${u}:${o}`)}for(var m=0,h=Array.from(this._touches.keys());m<h.length;m++){var g=h[m];this._blockedTouches.add(g)}this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear()}this._suppressed=e}},e.prototype.bindAction=function(e,t){this._bindings.set(e,m([],t,!0))},e.prototype.hasAction=function(e){return this._bindings.has(e)},e.prototype.unbindAction=function(e){this._bindings.delete(e)},e.prototype.setKeyState=function(e,t){t||this._blockedKeys.delete(e),t&&this._suppressed&&this._blockedKeys.add(e),t&&(this._suppressed||this._blockedKeys.has(e))||(t?this._keysDown.add(e):this._keysDown.delete(e))},e.prototype.setMouseButtonState=function(e,t){t||this._blockedMouse.delete(e),t&&this._suppressed&&this._blockedMouse.add(e),t&&(this._suppressed||this._blockedMouse.has(e))||(t?this._mouseDown.add(e):this._mouseDown.delete(e))},e.prototype.setGamepadButtonState=function(e,t,n){n===void 0&&(n=0);var r=`${n}:${e}`;if(t||this._blockedGamepad.delete(r),t&&this._suppressed&&this._blockedGamepad.add(r),!(t&&(this._suppressed||this._blockedGamepad.has(r)))){var i=this._gamepadDown.get(n);i||(i=new Set,this._gamepadDown.set(n,i)),t?i.add(e):i.delete(e)}},e.prototype.captureGamepadButton=function(e,t){var n;t===void 0&&(t=0),this._blockedGamepad.add(`${t}:${e}`),(n=this._gamepadDown.get(t))==null||n.delete(e)},e.prototype.pollGamepads=function(){if(typeof navigator<`u`&&typeof navigator.getGamepads==`function`){var e=navigator.getGamepads();if(e)for(var t=0;t<e.length;t+=1){var n=e[t];if(n){for(var r=0;r<n.buttons.length;r+=1)this.setGamepadButtonState(r,!!n.buttons[r]?.pressed,n.index??t);if(this._suppressed)for(var i=0;i<n.axes.length;i++)Math.abs(n.axes[i])>=.15&&this._blockedAxes.add(`${n.index??t}:${i}`)}}}},e.prototype.getGamepadAxis=function(e,t,n){if(t===void 0&&(t=0),n===void 0&&(n=.15),typeof navigator>`u`||typeof navigator.getGamepads!=`function`)return 0;var r=navigator.getGamepads()?.[t]?.axes?.[e]??0,i=`${t}:${e}`;return Math.abs(r)<n?this._blockedAxes.delete(i):this._suppressed&&this._blockedAxes.add(i),this._suppressed||this._blockedAxes.has(i)||Math.abs(r)<n?0:r},e.prototype.setTouchPoint=function(e,t,n,r){if(r||this._blockedTouches.delete(e),this._suppressed&&r&&this._blockedTouches.add(e),!(r&&(this._suppressed||this._blockedTouches.has(e)))){if(!r)this._touches.delete(e);else{var i=this._touches.get(e);i?(i.x=t,i.y=n):this._touches.set(e,{id:e,x:t,y:n,startX:t,startY:n})}}},Object.defineProperty(e.prototype,"ActiveTouches",{get:function(){return Array.from(this._touches.values())},enumerable:!1,configurable:!0}),e.prototype.getVirtualStick=function(e,t,n,r){r===void 0&&(r=.15);for(var i=Math.max(1,n),a=Array.from(this._touches.values()),o=0;o<a.length;o+=1){var s=a[o];if(Math.hypot(s.startX-e,s.startY-t)<=i*1.25){var c=s.x-e,l=s.y-t,u=Math.hypot(c,l);if(u===0)return{x:0,y:0,active:!0};var d=Math.min(1,u/i);return d<r?{x:0,y:0,active:!0}:{x:c/u*d,y:l/u*d,active:!0}}}return{x:0,y:0,active:!1}},e.prototype.clearAll=function(){this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear(),this._blockedKeys.clear(),this._blockedMouse.clear(),this._blockedGamepad.clear(),this._blockedAxes.clear(),this._blockedTouches.clear()},e.prototype.evaluateAction=function(e){var t=this._bindings.get(e);if(!t)return!1;for(var n=0;n<t.length;n+=1){var r=t[n];if(typeof r==`string`){if(this._keysDown.has(r))return!0}else if(`mouseButton`in r){if(this._mouseDown.has(r.mouseButton))return!0}else if(`gamepadButton`in r){var i=r.gamepadIndex??0;if(this._gamepadDown.get(i)?.has(r.gamepadButton))return!0}else for(var a=r.touchRect,o=a.x,s=a.y,c=a.width,l=a.height,u=Array.from(this._touches.values()),d=0;d<u.length;d+=1){var f=u[d];if(f.x>=o&&f.x<=o+c&&f.y>=s&&f.y<=s+l)return!0}}return!1},e.prototype.update=function(){if(this._suppressed)this._prevActions.clear(),this._currActions.clear();else{this._prevActions=new Set(this._currActions),this._currActions.clear();for(var e=Array.from(this._bindings.keys()),t=0;t<e.length;t+=1)this.evaluateAction(e[t])&&this._currActions.add(e[t])}},e.prototype.isActionPressed=function(e){return this._currActions.has(e)},e.prototype.isActionJustPressed=function(e){return this._currActions.has(e)&&!this._prevActions.has(e)},e.prototype.isActionJustReleased=function(e){return!this._currActions.has(e)&&this._prevActions.has(e)},e.prototype.getActionStates=function(){var e=this;return Array.from(this._bindings.keys(),function(t){return{action:t,pressed:e.isActionPressed(t),justPressed:e.isActionJustPressed(t),justReleased:e.isActionJustReleased(t)}})},e}(),se=function(){function e(e){this._scenes=Object.create(null),this._current=null,this._activeGame=null,this._transition=null,this.layers=[],this.pending=[],this.visiting=!1,this.inputRevision=0,this._logger=e}return Object.defineProperty(e.prototype,"InputRevision",{get:function(){return this.inputRevision},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"LayerIds",{get:function(){return this.layers.map(function(e){return e.scene.Id})},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"HasModal",{get:function(){return this.layers.some(function(e){return!!e.modal||!!e.pauseBelow})},enumerable:!1,configurable:!0}),e.prototype.visit=function(e){if(this.visiting)return e();this.visiting=!0;try{for(var t=e(),n=0;n<this.pending.length;++n)this.pending[n]();return t}finally{this.pending.length=0,this.visiting=!1}},e.prototype.mutate=function(e){this.visiting?this.pending.push(e):this.visit(e)},e.prototype.validateLayer=function(e,t){if(!Number.isFinite(e.drawOrder??0)||!Number.isFinite(e.updateOrder??0))throw RangeError(`Invalid layer order`);for(var n=0,r=this.layers;n<r.length;n++){var i=r[n];if(i!==t){if(i.scene===e.scene)throw Error(`Scene is already on the stack`);if(e.worldId!==void 0&&e.worldId===i.worldId&&e.active!==!1&&i.active!==!1)throw Error(`World already has an update owner`)}}},e.prototype.refreshLayers=function(){var e,t,n;this.inputRevision++;var r=this._activeGame;(e=r?.setSceneInputSuppressed)==null||e.call(r,this.HasModal);for(var i=!1,a=this.layers.length-1;a>=0;--a){var o=this.layers[a],s=!i&&o.active!==!1;o.running!==s&&(o.running=s,s?(t=o.onResume)==null||t.call(o):(n=o.onSuspend)==null||n.call(o)),o.pauseBelow&&(i=!0)}},e.prototype.exitLayer=function(e){var t=this.layers.splice(e,1)[0];try{t.scene.onExit(this._activeGame)}finally{t.scene.clearClocks(),t.scene.deactivateVisualBehaviors()}},e.prototype.enterLayer=function(e,t,n){var r=this._activeGame;if(!r||!this._current)throw Error(`Switch to a base scene first`);if(n&&this.layers.length<2)throw Error(`No overlay to replace`);var i=d(d({},t),{scene:this.get(e),running:!0});this.validateLayer(i,n?this.layers[this.layers.length-1]:void 0);try{n&&this.exitLayer(this.layers.length-1),this.layers.push(i);try{i.scene.onEnter(r),i.scene.activateVisualBehaviors()}catch(e){throw this.exitLayer(this.layers.length-1),e}}finally{this.refreshLayers()}},e.prototype.pushLayer=function(e,t){var n=this;t===void 0&&(t={}),this.mutate(function(){return n.enterLayer(e,t,!1)})},e.prototype.replaceLayer=function(e,t){var n=this;t===void 0&&(t={}),this.mutate(function(){return n.enterLayer(e,t,!0)})},e.prototype.popLayer=function(){var e=this;this.mutate(function(){if(!(e.layers.length<2))try{e.exitLayer(e.layers.length-1)}finally{e.refreshLayers()}})},e.prototype.setLayer=function(e,t){var n=this;this.mutate(function(){var r=n.layers.find(function(t){return t.scene.Id===e});if(!r)throw Error(`Scene is not on the stack`);n.validateLayer(d(d({},r),t),r),Object.assign(r,t),n.refreshLayers()})},e.prototype.disposeLayers=function(){var e=this;this.mutate(function(){e._transition=null;for(var t;e.layers.length;)try{e.exitLayer(e.layers.length-1)}catch(e){t??=e}if(e.refreshLayers(),e._current=null,e._activeGame=null,t)throw t})},e.prototype.dispatchInput=function(e){var t=this;return this.visit(function(){for(var n=t.drawOrder(),r=n.length-1;r>=0;--r){var i=n[r];if((i.inputEnabled??i.running)&&i.onInput?.call(i,e)||i.modal||i.pauseBelow)return!0}return!1})},e.prototype.drawOrder=function(){return this.layers.slice().sort(function(e,t){return(e.drawOrder??0)-(t.drawOrder??0)})},e.prototype.forRunning=function(e){var t=this;this.layers.length&&(this.layers.length===1?this.layers[0].running&&this.visit(function(){return e(t.layers[0].scene)}):this.visit(function(){for(var n=t.layers.filter(function(e){return e.running}).sort(function(e,t){return(e.updateOrder??0)-(t.updateOrder??0)}),r=0,i=n;r<i.length;r++)e(i[r].scene)}))},Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsTransitioning",{get:function(){return this._transition!==null},enumerable:!1,configurable:!0}),e.prototype.add=function(e){if(this._scenes[e.Id])throw Error(`Scene '${e.Id}' already exists.`);this._scenes[e.Id]=e,this._logger.debug(`Added Scene '${e.Id}'.`)},e.prototype.has=function(e){return!!this._scenes[e]},e.prototype.get=function(e){if(!this._scenes[e])throw Error(`Scene '${e}' not found.`);return this._scenes[e]},e.prototype.remove=function(e,t){var n=this;return this._scenes[e]?this.visiting?(this.pending.push(function(){return n.removeNow(e,t)}),!0):this.visit(function(){return n.removeNow(e,t)}):!1},e.prototype.removeNow=function(e,t){if(!this._scenes[e])return!1;var n=this.layers.findIndex(function(t){return t.scene.Id===e});if(n>0)try{this.exitLayer(n)}finally{this.refreshLayers()}if(this._transition?.targetId===e&&(this._transition=null),this._current?.Id===e){this.clearOverlays(),this.layers.length=0;var r=t??this._activeGame;if(r)try{this._current.onExit(r)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}this._current=null,this._activeGame=null}return this._scenes[e].disposeVisualBehaviors(),delete this._scenes[e],!0},e.prototype.switchTo=function(e,t,n){var r=this,i=this.get(e);return this.visiting?(this.pending.push(function(){return r.switchNow(e,t,n)}),i):this.switchNow(e,t,n)},e.prototype.clearOverlays=function(){var e,t;if(this.inputRevision++,!(this.layers.length<2&&!this.HasModal)){for(;this.layers.length>1;)this.exitLayer(this.layers.length-1);(t=(e=this._activeGame)?.setSceneInputSuppressed)==null||t.call(e,!1)}},e.prototype.switchNow=function(e,t,n){var r=this.get(e);if(n&&(n.duration??.4)>0)return this._transition={targetId:e,game:t,type:n.type??`fade`,halfDuration:Math.max(.01,(n.duration??.4)/2),color:n.color??`#000000`,phase:`out`,elapsed:0},r;if(this._transition=null,this.clearOverlays(),this._current)try{this._current.onExit(t)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}return this._current=r,this.layers=[{scene:r,running:!0}],this._activeGame=t,this._current.onEnter(t),this._current===r&&r.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${e}'.`),r},e.prototype.update=function(e,t){if(this._transition&&this.layers[0]?.running!==!1){var n=this._transition;if(n.elapsed+=t,n.phase===`out`&&n.elapsed>=n.halfDuration){this.clearOverlays();var r=n.elapsed-n.halfDuration;if(this._current)try{this._current.onExit(n.game)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}var i=this.get(n.targetId);this._current=i,this.layers=[{scene:i,running:!0}],this._activeGame=n.game,this._current.onEnter(n.game),this._current===i&&i.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${n.targetId}'.`),n.phase=`in`,n.elapsed=r}n.phase===`in`&&n.elapsed>=n.halfDuration&&(this._transition=null)}this.forRunning(function(n){n.Timers.update(t),n.Tweens.update(t),n.onUpdate(e,t)})},e.prototype.updateVisualBehaviors=function(e){this.forRunning(function(t){return t.tickVisualBehaviors(e)})},e.prototype.captureVisualContacts=function(){this.forRunning(function(e){return e.captureVisualContacts()})},e.prototype.clearClocks=function(){for(var e=0,t=this.layers;e<t.length;e++)t[e].scene.clearClocks()},e.prototype.deactivateVisualBehaviors=function(){var e=this;this.visit(function(){return e.layers.forEach(function(e){return e.scene.deactivateVisualBehaviors()})})},e.prototype.activateVisualBehaviors=function(){var e=this;this.visit(function(){return e.layers.forEach(function(e){return e.scene.activateVisualBehaviors()})})},e.prototype.draw=function(e,t,n){var r=this;if(t===void 0&&(t=0),n===void 0&&(n=!1),this.visit(function(){for(var i=0,a=r.drawOrder();i<a.length;i++){var o=a[i];o.visible===!1||n&&o.capture===!1||o.scene.onDraw(e,o.running?t:0)}}),this._transition&&(e.Viewport.ActiveRenderer!==`external`||e.Viewport.Config.present2D||e.Viewport.NativeSurface)){var i=e.Viewport.Canvas2DContext;if(i){var a=this._transition,o=e.Viewport.Config.width??360,s=e.Viewport.Config.height??360,c=Math.min(1,Math.max(0,a.elapsed/a.halfDuration)),l=a.phase===`out`?c:1-c;if(i.save(),a.type===`fade`)i.globalAlpha=l,i.fillStyle=a.color,i.fillRect(0,0,o,s);else if(a.type===`wipe`){if(i.fillStyle=a.color,a.phase===`out`)i.fillRect(0,0,o*l,s);else{var u=o*(1-l);i.fillRect(u,0,o-u,s)}}else{var d=Math.hypot(o/2,s/2)*(1-l);i.fillStyle=a.color,i.beginPath(),i.rect(0,0,o,s),i.arc(o/2,s/2,Math.max(0,d),0,Math.PI*2,!0),i.fill()}i.restore()}}},e}(),ce=function(){function e(){this._handlers=new Set}return e.prototype.connect=function(e){var t=this;return this._handlers.add(e),function(){return t.disconnect(e)}},e.prototype.disconnect=function(e){this._handlers.delete(e)},e.prototype.clear=function(){this._handlers.clear()},e.prototype.emit=function(e){for(var t=Array.from(this._handlers),n=0;n<t.length;n+=1)t[n](e)},e}(),le=function(){function e(){this._nextId=1,this._timers=[]}return e.prototype.after=function(e,t){var n=this._nextId++;return this._timers.push({id:n,interval:Math.max(0,e),remaining:Math.max(0,e),repeat:!1,callback:t}),n},e.prototype.every=function(e,t){var n=this._nextId++,r=Math.max(.001,e);return this._timers.push({id:n,interval:r,remaining:r,repeat:!0,callback:t}),n},e.prototype.cancel=function(e){var t=this._timers.length;return this._timers=this._timers.filter(function(t){return t.id!==e}),this._timers.length!==t},e.prototype.clear=function(){this._timers=[]},e.prototype.update=function(e){if(!(e<=0||this._timers.length===0)){for(var t=new Set,n=m([],this._timers,!0),r=0;r<n.length;r+=1){var i=n[r];if(this._timers.includes(i)&&(i.remaining-=e,i.remaining<=0)){if(i.repeat)for(;i.remaining<=0&&this._timers.includes(i);)i.remaining+=i.interval,i.callback();else t.add(i.id),i.callback()}}t.size>0&&(this._timers=this._timers.filter(function(e){return!t.has(e.id)}))}},e}(),F={linear:function(e){return e},easeInQuad:function(e){return e*e},easeOutQuad:function(e){return e*(2-e)},easeInOutQuad:function(e){return e<.5?2*e*e:-1+(4-2*e)*e}},ue=function(){function e(){this._nextId=1,this._tweens=[]}return e.prototype.to=function(e,t,n,r,i){r===void 0&&(r=F.linear);for(var a=this._nextId++,o={},s=Object.keys(t),c=0;c<s.length;c+=1){var l=s[c];o[l]=typeof e[l]==`number`?e[l]:0}return this._tweens.push({id:a,target:e,startValues:o,endValues:d({},t),duration:Math.max(1e-4,n),elapsed:0,easing:r,onComplete:i}),a},e.prototype.cancel=function(e){var t=this._tweens.length;return this._tweens=this._tweens.filter(function(t){return t.id!==e}),this._tweens.length!==t},e.prototype.clear=function(){this._tweens=[]},e.prototype.update=function(e){var t;if(!(e<=0||this._tweens.length===0)){for(var n=new Set,r=m([],this._tweens,!0),i=0;i<r.length;i+=1){var a=r[i];if(this._tweens.includes(a)){a.elapsed=Math.min(a.duration,a.elapsed+e);var o=a.elapsed/a.duration,s=a.easing(o);if(this._tweens.includes(a)){for(var c=Object.keys(a.endValues),l=0;l<c.length;l+=1){var u=c[l],d=a.startValues[u],f=a.endValues[u];a.target[u]=d+(f-d)*s}a.elapsed>=a.duration&&(n.add(a.id),(t=a.onComplete)==null||t.call(a))}}}n.size>0&&(this._tweens=this._tweens.filter(function(e){return!n.has(e.id)}))}},e}(),de=function(){function e(e){this.isHovered=!1,this.isPressed=!1,this.isFocused=!1,this.id=e.id,this.bounds=d({},e.bounds),this.visible=e.visible??!0,this.enabled=e.enabled??!0,this.zIndex=e.zIndex??0,this.focusOrder=e.focusOrder,this.consumePointer=e.consumePointer??!0,this.ariaLabel=e.ariaLabel}return e.prototype.containsPoint=function(e,t){return e>=this.bounds.x&&e<=this.bounds.x+this.bounds.width&&t>=this.bounds.y&&t<=this.bounds.y+this.bounds.height},e}(),I=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.backgroundColor=t.backgroundColor??`rgba(15, 23, 42, 0.9)`,n.borderColor=t.borderColor,n.borderWidth=t.borderWidth??1,n}return t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.backgroundColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),this.borderColor&&this.borderWidth>0&&(t.strokeStyle=this.borderColor,t.lineWidth=this.borderWidth,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height))}},t}(de),fe=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,d({consumePointer:!1},t))||this,n.text=t.text,n.font=t.font??{family:`sans-serif`,size:`14px`,color:`#f8fafc`},n.textOptions=t.textOptions??{align:`left`,valign:`top`,wrap:!0},n}return t.prototype.draw=function(e){this.visible&&e.drawTextBlock(this.text,this.bounds,this.font,this.textOptions)},t}(de),L=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.label=t.label,n.font=t.font??{family:`sans-serif`,size:`14px`,weight:`bold`},n.colors={normal:t.colors?.normal??`#1e293b`,hover:t.colors?.hover??`#334155`,pressed:t.colors?.pressed??`#0f172a`,disabled:t.colors?.disabled??`#475569`,border:t.colors?.border??`#94a3b8`,text:t.colors?.text??`#f8fafc`,disabledText:t.colors?.disabledText??`#94a3b8`},t.onClick&&(n.onClick=t.onClick),n}return t.prototype.onKeyDown=function(e){var t;return!this.visible||!this.enabled?!1:e===`Enter`||e===` `?((t=this.onClick)==null||t.call(this),!0):!1},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=this.colors.normal;this.enabled?this.isPressed?n=this.colors.pressed:this.isHovered&&(n=this.colors.hover):n=this.colors.disabled,t.fillStyle=n,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#38bdf8`:this.colors.border,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),e.drawTextBlock(this.label,this.bounds,d(d({},this.font),{color:this.enabled?this.colors.text:this.colors.disabledText}),{align:`center`,valign:`middle`,wrap:!1})}},t}(de),pe=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,d({consumePointer:!1},t))||this,n._value=Math.min(1,Math.max(0,t.value??0)),n.trackColor=t.trackColor??`#1e293b`,n.fillColor=t.fillColor??`#22c55e`,n.borderColor=t.borderColor??`#64748b`,n}return Object.defineProperty(t.prototype,"Value",{get:function(){return this._value},set:function(e){this._value=Math.min(1,Math.max(0,e))},enumerable:!1,configurable:!0}),t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.trackColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=Math.round(this.bounds.width*this._value);n>0&&(t.fillStyle=this.fillColor,t.fillRect(this.bounds.x,this.bounds.y,n,this.bounds.height)),t.strokeStyle=this.borderColor,t.lineWidth=1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height)}},t}(de),R=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,d({consumePointer:!1},t))||this,n._children=[],n.direction=t.direction??`vertical`,n.spacing=t.spacing??8,n.padding=t.padding??0,n}return Object.defineProperty(t.prototype,"Children",{get:function(){return this._children},enumerable:!1,configurable:!0}),t.prototype.addChild=function(e){this._children.push(e),this.layout()},t.prototype.layout=function(){for(var e=this.bounds.x+this.padding,t=this.bounds.y+this.padding,n=0,r=this._children;n<r.length;n++){var i=r[n];i.bounds.x=e,i.bounds.y=t,this.direction===`vertical`?t+=i.bounds.height+this.spacing:e+=i.bounds.width+this.spacing}},t.prototype.draw=function(e){if(this.visible)for(var t=0,n=this._children;t<n.length;t++)n[t].draw(e)},t}(de),me=function(){function e(e){this.onModalChange=e,this._nodes=new Map,this._focusedNode=null,this._modals=[]}return Object.defineProperty(e.prototype,"HasModal",{get:function(){return this._modals.length>0},enumerable:!1,configurable:!0}),e.prototype.pushModal=function(e){var t=this,n;if(!e.length||e.some(function(e){return t._nodes.get(e.id)!==e}))throw Error(`Modal nodes must be registered UI roots.`);for(var r={nodes:new Set(e),previous:this._focusedNode},i=0,a=this.getSortedNodesTopFirst();i<a.length;i++){var o=a[i];o.isPressed=!1,o.isHovered=!1}this._modals.push(r),this._modals.length===1&&((n=this.onModalChange)==null||n.call(this,!0)),this.setFocus(null),this.focusNext();var s=!1;return function(){var e;if(!s){s=!0;var n=t._modals.indexOf(r);if(!(n<0)){var i=n===t._modals.length-1;if(t._modals.splice(n,1),t.HasModal||(e=t.onModalChange)==null||e.call(t,!1),!i){var a=t._modals[n];a&&(a.previous=r.previous)}else{var o=t.inputRoots().flatMap(function(e){return t.flatten(e)});t.setFocus(r.previous&&o.includes(r.previous)&&r.previous.visible&&r.previous.enabled?r.previous:null),!t._focusedNode&&t.HasModal&&t.focusNext()}}}}},e.prototype.inputRoots=function(){var e=this._modals[this._modals.length-1];return Array.from(this._nodes.values()).filter(function(t){return!e||e.nodes.has(t)})},e.prototype.flatten=function(e){var t=this;return m([e],e instanceof R||e instanceof _e?e.Children.flatMap(function(e){return t.flatten(e)}):[],!0)},e.prototype.has=function(e){return this._nodes.has(e)},e.prototype.add=function(e){if(this._nodes.has(e.id))throw Error(`UI node '${e.id}' already exists.`);this._nodes.set(e.id,e)},e.prototype.get=function(e){var t=this._nodes.get(e);if(!t)throw Error(`UI node '${e}' not found.`);return t},e.prototype.remove=function(e){var t=this,n=this._nodes.get(e);if(!n)return!1;var r=function(e){return e===t._focusedNode||(e instanceof R||e instanceof _e)&&e.Children.some(r)};return r(n)&&this.setFocus(null),this._nodes.delete(e)},e.prototype.clear=function(){var e;this._focusedNode&&(this._focusedNode.isFocused=!1),this._nodes.clear();var t=this.HasModal;this._modals=[],t&&((e=this.onModalChange)==null||e.call(this,!1)),this._focusedNode=null},e.prototype.setFocus=function(e){var t=this;e&&this.HasModal&&!this.inputRoots().some(function(n){return t.flatten(n).includes(e)})||(this._focusedNode&&this._focusedNode!==e&&(this._focusedNode.isFocused=!1),this._focusedNode=e,e&&(e.isFocused=!0))},e.prototype.getSortedNodesTopFirst=function(){for(var e=[],t=this.inputRoots(),n=function(t){if(e.push(t),t instanceof R)for(var r=0,i=t.Children;r<i.length;r++)n(i[r])},r=0,i=t;r<i.length;r++)n(i[r]);return e.sort(function(e,t){return t.zIndex-e.zIndex})},e.prototype.handlePointerMove=function(e,t){for(var n,r,i,a=this.HasModal,o=this.getSortedNodesTopFirst(),s=!1,c=0,l=o;c<l.length;c++){var u=l[c],d=!s&&u.visible&&u.enabled&&u.containsPoint(e,t);d&&!u.isHovered?(u.isHovered=!0,(n=u.onPointerEnter)==null||n.call(u)):!d&&u.isHovered&&(u.isHovered=!1,(r=u.onPointerLeave)==null||r.call(u)),d&&((i=u.onPointerMove)==null||i.call(u,e,t)),d&&u.consumePointer&&(s=!0)}return s||a||this.HasModal},e.prototype.handlePointerDown=function(e,t){for(var n,r=this.getSortedNodesTopFirst(),i=0,a=r;i<a.length;i++){var o=a[i];if(o.visible&&o.enabled&&o.containsPoint(e,t)&&o.consumePointer)return o.isPressed=!0,this.setFocus(o),(n=o.onPointerDown)==null||n.call(o,e,t),!0}return this.setFocus(null),this.HasModal},e.prototype.handlePointerUp=function(e,t){for(var n,r,i=this.HasModal,a=this.getSortedNodesTopFirst(),o=!1,s=0,c=a;s<c.length;s++){var l=c[s],u=l.isPressed;l.isPressed=!1,u&&l.visible&&l.enabled&&l.containsPoint(e,t)&&((n=l.onPointerUp)==null||n.call(l,e,t),(r=l.onClick)==null||r.call(l),l.consumePointer&&(o=!0))}return o||i||this.HasModal},e.prototype.cancelPointer=function(){for(var e=0,t=this.getSortedNodesTopFirst();e<t.length;e++){var n=t[e];n.isPressed=!1}},e.prototype.focusNext=function(e){e===void 0&&(e=!1);for(var t=[],n=function(e){if(e.visible&&e.enabled&&(e.onKeyDown&&t.push(e),e instanceof R))for(var r=0,i=e.Children;r<i.length;r++)n(i[r])},r=0,i=this.inputRoots();r<i.length;r++)n(i[r]);if(t.sort(function(e,t){return(e.focusOrder??2**53-1)-(t.focusOrder??2**53-1)}),!t.length)return this.setFocus(null),this.HasModal;var a=t.indexOf(this._focusedNode),o=a<0?e?t.length-1:0:(a+(e?-1:1)+t.length)%t.length;return this.setFocus(t[o]),!0},e.prototype.handleKeyDown=function(e,t){var n=this,r;t===void 0&&(t=!1);var i=this.HasModal;if(e===`Tab`)return this.focusNext(t);var a=function(e){return e.visible&&e.enabled&&(e===n._focusedNode||(e instanceof R||e instanceof _e)&&e.Children.some(a))};return this._focusedNode&&!this.inputRoots().some(a)&&this.setFocus(null),this._focusedNode?!!(r=this._focusedNode).onKeyDown?.call(r,e)||i||this.HasModal:i||this.HasModal},e.prototype.draw=function(e){for(var t=Array.from(this._nodes.values()).sort(function(e,t){return e.zIndex-t.zIndex}),n=0,r=t;n<r.length;n++)r[n].draw(e)},e}();function z(e,t,n){var r=t.image,i=t.border,a=t.source?.x??0,o=t.source?.y??0,s=t.source?.width??r.width,c=t.source?.height??r.height,l=Math.max(1,Math.min(i,Math.floor(s/2),Math.floor(c/2))),u=Math.min(l,Math.floor(n.width/2),Math.floor(n.height/2)),d=Math.max(0,s-l*2),f=Math.max(0,c-l*2),p=Math.max(0,n.width-u*2),m=Math.max(0,n.height-u*2),h=n.x,g=n.y,_=n.width,v=n.height;e.drawImage(r,a,o,l,l,h,g,u,u),e.drawImage(r,a+s-l,o,l,l,h+_-u,g,u,u),e.drawImage(r,a,o+c-l,l,l,h,g+v-u,u,u),e.drawImage(r,a+s-l,o+c-l,l,l,h+_-u,g+v-u,u,u),p>0&&(e.drawImage(r,a+l,o,d,l,h+u,g,p,u),e.drawImage(r,a+l,o+c-l,d,l,h+u,g+v-u,p,u)),m>0&&(e.drawImage(r,a,o+l,l,f,h,g+u,u,m),e.drawImage(r,a+s-l,o+l,l,f,h+_-u,g+u,u,m)),p>0&&m>0&&e.drawImage(r,a+l,o+l,d,f,h+u,g+u,p,m)}var B=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.min=t.min??0,n.max=t.max??1,n.step=t.step??0,n._value=n.clampAndSnap(t.value??n.min),n.onChange=t.onChange,n}return Object.defineProperty(t.prototype,"Value",{get:function(){return this._value},set:function(e){var t,n=this.clampAndSnap(e);n!==this._value&&(this._value=n,(t=this.onChange)==null||t.call(this,this._value))},enumerable:!1,configurable:!0}),t.prototype.clampAndSnap=function(e){var t=Math.min(this.max,Math.max(this.min,e));return this.step>0?Math.min(this.max,Math.max(this.min,Math.round((t-this.min)/this.step)*this.step+this.min)):t},t.prototype.onPointerDown=function(e){this.updateFromPointer(e)},t.prototype.onPointerMove=function(e){this.isPressed&&this.updateFromPointer(e)},t.prototype.updateFromPointer=function(e){var t=this.bounds.width>0?(e-this.bounds.x)/this.bounds.width:0;this.Value=this.min+Math.min(1,Math.max(0,t))*(this.max-this.min)},t.prototype.onKeyDown=function(e){var t=this.step>0?this.step:(this.max-this.min)*.1;return e===`ArrowRight`?(this.Value=this._value+t,!0):e===`ArrowLeft`&&(this.Value=this._value-t,!0)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=this.bounds.y+this.bounds.height/2;t.fillStyle=`#1e293b`,t.fillRect(this.bounds.x,n-3,this.bounds.width,6);var r=this.max>this.min?(this._value-this.min)/(this.max-this.min):0,i=Math.round(this.bounds.width*r);t.fillStyle=`#00d4ff`,t.fillRect(this.bounds.x,n-3,i,6),t.beginPath(),t.arc(this.bounds.x+i,n,7,0,Math.PI*2),t.fillStyle=this.isFocused?`#ff8c1a`:`#f8fafc`,t.fill()}},t}(de),he=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.label=t.label??``,n.checked=!!t.checked,n.onChange=t.onChange,n}return t.prototype.onClick=function(){var e;this.enabled&&(this.checked=!this.checked,(e=this.onChange)==null||e.call(this,this.checked))},t.prototype.onKeyDown=function(e){return e===`Enter`||e===` `?(this.onClick(),!0):!1},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=Math.min(20,this.bounds.height),r=this.bounds.x,i=this.bounds.y+(this.bounds.height-n)/2;t.fillStyle=this.checked?`#00d4ff`:`#1e293b`,t.fillRect(r,i,n,n),t.strokeStyle=this.isFocused?`#ff8c1a`:`#94a3b8`,t.lineWidth=1.5,t.strokeRect(r,i,n,n),this.label&&e.drawText(this.label,{x:r+n+8,y:i+2},{family:`sans-serif`,size:`14px`,color:`#f8fafc`})}},t}(de),ge=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.value=t.value??``,n.placeholder=t.placeholder??``,n.maxLength=t.maxLength??64,n.onChange=t.onChange,n.onSubmit=t.onSubmit,n}return t.prototype.onKeyDown=function(e){var t,n,r;return e===`Backspace`?(this.value.length>0&&(this.value=this.value.slice(0,-1),(t=this.onChange)==null||t.call(this,this.value)),!0):e===`Enter`?((n=this.onSubmit)==null||n.call(this,this.value),!0):e.length===1&&this.value.length<this.maxLength&&(this.value+=e,(r=this.onChange)==null||r.call(this,this.value),!0)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=`#0f172a`,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#00d4ff`:`#475569`,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=this.value||this.placeholder,r=this.value?`#f8fafc`:`#64748b`;if(e.drawText(n,{x:this.bounds.x+8,y:this.bounds.y+8},{family:`sans-serif`,size:`14px`,color:r}),this.isFocused){var i=typeof t.measureText==`function`?t.measureText(this.value).width:this.value.length*8,a=Math.min(this.bounds.x+this.bounds.width-4,this.bounds.x+10+i);t.save(),t.fillStyle=`#facc15`,t.fillRect(a,this.bounds.y+4,2,Math.max(1,this.bounds.height-8)),t.restore()}}},t}(de),_e=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,d({consumePointer:!1},t))||this,n._scrollY=0,n._children=[],n.contentHeight=t.contentHeight??t.bounds.height,n}return Object.defineProperty(t.prototype,"ScrollY",{get:function(){return this._scrollY},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"Children",{get:function(){return this._children},enumerable:!1,configurable:!0}),t.prototype.addChild=function(e){this._children.push(e)},t.prototype.scrollTo=function(e){var t=Math.max(0,this.contentHeight-this.bounds.height);this._scrollY=Math.min(t,Math.max(0,e))},t.prototype.scrollBy=function(e){this.scrollTo(this._scrollY+e)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.save(),t.beginPath(),t.rect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.clip(),t.translate(0,-this._scrollY);for(var n=0;n<this._children.length;n+=1)this._children[n].draw(e);t.restore()}},t}(de),ve=function(e){u(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.speaker=``,n.choices=[],n._fullText=``,n._revealedChars=0,n._hoveredChoice=-1,n._selectedChoice=0,n.charsPerSecond=Math.max(1,t.charsPerSecond??40),n.backgroundColor=t.backgroundColor??`rgba(7, 11, 18, 0.94)`,n.borderColor=t.borderColor??`#00d4ff`,n.font=t.font??{family:`sans-serif`,size:`14px`,color:`#f8fafc`},n.onAdvance=t.onAdvance,n}return Object.defineProperty(t.prototype,"FullText",{get:function(){return this._fullText},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"VisibleText",{get:function(){return this._fullText.slice(0,Math.floor(this._revealedChars))},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"IsTyping",{get:function(){return Math.floor(this._revealedChars)<this._fullText.length},enumerable:!1,configurable:!0}),t.prototype.show=function(e,t,n){t===void 0&&(t=``),n===void 0&&(n=[]),this._fullText=e,this.speaker=t,this.choices=n,this._revealedChars=0,this._hoveredChoice=-1,this._selectedChoice=0,this.visible=!0},t.prototype.update=function(e){!this.visible||e<=0||!this.IsTyping||(this._revealedChars=Math.min(this._fullText.length,this._revealedChars+this.charsPerSecond*e))},t.prototype.skipOrAdvance=function(){var e;this.IsTyping?this._revealedChars=this._fullText.length:this.choices.length===0&&((e=this.onAdvance)==null||e.call(this))},t.prototype.selectChoice=function(e){var t,n;return this.IsTyping||e<0||e>=this.choices.length?!1:((n=(t=this.choices[e]).onSelect)==null||n.call(t),!0)},t.prototype.getChoiceRect=function(e){var t=this.bounds.y+this.bounds.height-8-(this.choices.length-e)*20;return{x:this.bounds.x+12,y:t,width:Math.max(20,this.bounds.width-24),height:18}},t.prototype.getChoiceIndexAt=function(e,t){if(this.IsTyping||this.choices.length===0)return-1;for(var n=0;n<this.choices.length;n+=1){var r=this.getChoiceRect(n);if(e>=r.x&&e<=r.x+r.width&&t>=r.y&&t<=r.y+r.height)return n}return-1},t.prototype.onPointerMove=function(e,t){this._hoveredChoice=this.getChoiceIndexAt(e,t),this._hoveredChoice>=0&&(this._selectedChoice=this._hoveredChoice)},t.prototype.onPointerLeave=function(){this._hoveredChoice=-1},t.prototype.onPointerUp=function(e,t){if(this.IsTyping||this.choices.length===0)this.skipOrAdvance();else{var n=this.getChoiceIndexAt(e,t);n>=0&&this.selectChoice(n)}},t.prototype.onKeyDown=function(e){if(e===`ArrowUp`&&this.choices.length>0)return this._selectedChoice=(this._selectedChoice-1+this.choices.length)%this.choices.length,!0;if(e===`ArrowDown`&&this.choices.length>0)return this._selectedChoice=(this._selectedChoice+1)%this.choices.length,!0;if(e===`Enter`||e===` `)return this.IsTyping||this.choices.length===0?this.skipOrAdvance():this.selectChoice(this._selectedChoice),!0;var t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=this.choices.length&&this.selectChoice(t-1)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.backgroundColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.borderColor,t.lineWidth=2,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=this.bounds.y+12;if(this.speaker&&(e.drawText(this.speaker,{x:this.bounds.x+14,y:n},{family:this.font.family,size:`13px`,weight:`bold`,color:`#ff8c1a`}),n+=20),e.drawTextBlock(this.VisibleText,{x:this.bounds.x+14,y:n,width:Math.max(20,this.bounds.width-28),height:Math.max(20,this.bounds.height-32)},this.font),!this.IsTyping&&this.choices.length>0)for(var r=this._hoveredChoice>=0?this._hoveredChoice:this._selectedChoice,i=0;i<this.choices.length;i+=1){var a=this.getChoiceRect(i),o=i===r;o&&(t.fillStyle=this._hoveredChoice===i?`rgba(0, 212, 255, 0.22)`:`rgba(0, 212, 255, 0.1)`,t.fillRect(a.x,a.y,a.width,a.height),t.strokeStyle=`#00d4ff`,t.lineWidth=1,t.strokeRect(a.x,a.y,a.width,a.height));var s=o?`› `:`  `;e.drawText(`${s}[${i+1}] ${this.choices[i].label}`,{x:a.x+6,y:a.y+3},{family:this.font.family,size:`12px`,weight:o?`bold`:`normal`,color:o?`#fde047`:`#38bdf8`})}}},t}(de);(function(){function e(e,t){t===void 0&&(t=[]);var n=this;this._nodes=new Map,this._current=null,this._box=e;for(var r=0;r<t.length;r+=1)this._nodes.set(t[r].id,t[r]);this._box.onAdvance=function(){return n.next()}}return Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),e.prototype.start=function(e){var t=this,n=this._nodes.get(e);if(!n)throw Error(`Dialog node '${e}' not found.`);this._current=n;var r=(n.choices??[]).map(function(e){return d(d({},e),{onSelect:function(){var n;(n=e.onSelect)==null||n.call(e),e.nextId?t.start(e.nextId):t.end()}})});this._box.show(n.text,n.speaker??``,r)},e.prototype.next=function(){this._current&&(this._current.nextId?this.start(this._current.nextId):this.end())},e.prototype.end=function(){var e;this._current=null,this._box.visible=!1,(e=this.onEnd)==null||e.call(this)},e})();var ye;{let e=ye||={};e[e.unknown=0]=`unknown`,e[e.left=1]=`left`,e[e.right=2]=`right`,e[e.middle=3]=`middle`,e[e.back=4]=`back`,e[e.forward=5]=`forward`}var be={name:`Unnamed Game`,logLevel:ie.info},xe=.25,Se=5,Ce=function(){function e(e,t){e===void 0&&(e=be),t===void 0&&(t={});var n=this;this._uiGamepadButtons=new Set,this._resetFrameTime=!1,this._isFocused=!1,this._config=d(d({},be),e),this.instanceID=Math.round(Math.random()*1e3),this._logger=new ae(this.instanceID.toString(),this._config.logLevel??ie.info),this._logger.info(`Initializing game instance...`),this._state=t,this._sprites=new N(this._logger),this._viewport=new j(this._sprites,this._logger,e.viewport),this._elements=new ee(this._logger),this._scenes=new se(this._logger),this._input=new oe,this._ui=new me(function(e){n._input.setSuppressed(e||n._scenes.HasModal),e&&n._pressedKeys.clear()}),this._timers=new le,this._tweens=new ue,this._fonts=new ne(this._logger),this._sounds=new re(this._logger),this._isPaused=!0,this._isRunning=!1,this._mountedCanvas=null,this._ownsCanvas=!1,this._cleanupListeners=[],this._cleanupVisibility=null,this._pressedKeys=new Set,this._rafId=null,this._timeoutId=null,this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0,this._loopGeneration=0}return Object.defineProperty(e.prototype,"IsLoopActive",{get:function(){return this._isRunning&&(this._rafId!==null||this._timeoutId!==null)},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPaused",{get:function(){return this._isPaused},enumerable:!1,configurable:!0}),e.prototype.isKeyDown=function(e){return this._pressedKeys.has(e)},e.prototype.mount=function(e,t){t===void 0&&(t={}),this._mountedCanvas&&this.unmount();var n;if(typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement)n=e,this._ownsCanvas=!1;else{if(typeof document>`u`)throw Error(`Cannot mount Game without a DOM document.`);n=document.createElement(`canvas`),n.id=`${t.id??this._config.name}:${this.instanceID}`,t.className&&(n.className=t.className),n.style.width=`100%`,n.style.height=`100%`,n.tabIndex=0,e.appendChild(n),this._ownsCanvas=!0}this._mountedCanvas=n;try{this._viewport.attachCanvas(n),this.bindCanvasEvents(n),this.start()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this.cleanupMountResources(),e}return n},e.prototype.unmount=function(){this.terminate(),this.cleanupMountResources()},e.prototype.cleanupMountResources=function(){for(var e=0,t=this._cleanupListeners.splice(0);e<t.length;e++)(0,t[e])();this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._sounds.dispose(),this._viewport.detachCanvas(),this._ownsCanvas&&this._mountedCanvas?.parentNode&&this._mountedCanvas.parentNode.removeChild(this._mountedCanvas),this._mountedCanvas=null,this._ownsCanvas=!1},e.prototype.start=function(){this._logger.info(`Game is starting...`),this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._timers.clear(),this._tweens.clear(),this._sounds.reopen(),this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0,this.attachVisibilityListener();var e=this._loopGeneration;try{this.onReady()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._timers.clear(),this._tweens.clear(),this.stopLoop(),e}e===this._loopGeneration&&(this._scenes.activateVisualBehaviors(),this._isPaused=!1,this._isRunning=!0,this.startGameLoop(),this._logger.info(`Game has started!`))},e.prototype.pause=function(){this._isPaused=!this._isPaused,this._logger.info(`Game is ${this._isPaused?`paused`:`unpaused`}.`)},e.prototype.terminate=function(){this._logger.info(`Game is terminating...`),this.cleanupRunResources(!0);var e=this._loopGeneration;try{this.onDisengaged()}finally{var t=this._loopGeneration!==e||this._isRunning||!this._isPaused;this.cleanupRunResources(t)}this._logger.info(`Game is terminated!`)},e.prototype.cleanupRunResources=function(e){this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._timers.clear(),this._tweens.clear(),this._scenes.deactivateVisualBehaviors(),this._scenes.clearClocks(),e&&this._sounds.stopAll()},e.prototype.step=function(e){if(this._isPaused)return 0;var t=this._loopGeneration,n=Math.max(1,this._viewport.Config.fps??60),r=1/n,i=Math.min(Math.max(0,e),xe);this._accumulator+=i;for(var a=0;this._accumulator>=r&&a<Se;)if(this._accumulator-=r,this._input.pollGamepads(),this.pollModalGamepad(),this._input.update(),this._timers.update(r),this.isStepInterrupted(t)||(this._tweens.update(r),this.isStepInterrupted(t))||(this._scenes.updateVisualBehaviors(r),this.isStepInterrupted(t))||(this.onUpdate(r),a+=1,this.isStepInterrupted(t))||(this._scenes.captureVisualContacts(),this.isStepInterrupted(t)))return a;a===Se&&this._accumulator>=r&&(this._accumulator=0),this._frameCounter+=1,this._fpsElapsed+=i,this._fpsElapsed>=1&&(this._measuredFps=Math.round(this._frameCounter/this._fpsElapsed),this._frameCounter=0,this._fpsElapsed=0);var o={frameCurrent:this._frameCounter%n+1,frameMax:n,fps:this._measuredFps||n};return this.isStepInterrupted(t)||(this.onDraw(i,o),(this._viewport.ActiveRenderer!==`external`||this._viewport.Config.present2D||this._viewport.NativeSurface)&&this._viewport.Config.showPerfStats&&this._viewport.Canvas&&this._viewport.drawText(`FPS: ${o.fps} (${o.frameCurrent}/${o.frameMax})`,{x:8,y:8},{family:`monospace`,size:`12px`,color:`#0f0`}),(this._viewport.ActiveRenderer!==`external`||this._viewport.Config.present2D||this._viewport.NativeSurface)&&this._viewport.Config.showFocusIndicator!==!1&&this._viewport.Canvas&&this.drawFocusIndicator(),this._viewport.flush()),a},e.prototype.stepOnce=function(e){if(!this._isRunning||!this._isPaused)throw Error(`Single-step requires a running, paused game.`);var t=this._loopGeneration;this._isPaused=!1;try{return this.step(e)}finally{this._isRunning&&this._loopGeneration===t&&(this._isPaused=!0)}},Object.defineProperty(e.prototype,"IsFocused",{get:function(){return this._isFocused},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Elements",{get:function(){return this._elements},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Scenes",{get:function(){return this._scenes},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"UI",{get:function(){return this._ui},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Input",{get:function(){return this._input},enumerable:!1,configurable:!0}),e.prototype.setSceneInputSuppressed=function(e){this._input.setSuppressed(e||this._ui.HasModal),e&&(this._pressedKeys.clear(),this._ui.cancelPointer())},e.prototype.pollModalGamepad=function(){if(typeof navigator<`u`&&typeof navigator.getGamepads==`function`){for(var e=new Set,t=0,n=Array.from(navigator.getGamepads()??[]);t<n.length;t++){var r=n[t];if(r)for(var i=0;i<r.buttons.length;i++){var a=`${r.index}:${i}`;r.buttons[i]?.pressed&&(e.add(a),this._uiGamepadButtons.has(a)||(this._scenes.dispatchInput({type:`gamepad`,button:i,index:r.index})?this._input.captureGamepadButton(i,r.index):this._ui.HasModal&&[0,12,13,14,15].includes(i)&&(i===12||i===13?this._ui.focusNext(i===12):this._ui.handleKeyDown(i===0?`Enter`:i===14?`ArrowLeft`:`ArrowRight`))))}}this._uiGamepadButtons.clear();for(var o=0,s=Array.from(e);o<s.length;o++){var a=s[o];this._uiGamepadButtons.add(a)}}},Object.defineProperty(e.prototype,"Timers",{get:function(){return this._timers},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Tweens",{get:function(){return this._tweens},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Fonts",{get:function(){return this._fonts},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Logger",{get:function(){return this._logger},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Sounds",{get:function(){return this._sounds},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Sprites",{get:function(){return this._sprites},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"State",{get:function(){return this._state},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Viewport",{get:function(){return this._viewport},enumerable:!1,configurable:!0}),e.prototype.onDraw=function(e,t){this._scenes.draw(this,e)},e.prototype.onUpdate=function(e){this._scenes.update(this,e)},e.prototype.attachVisibilityListener=function(){var e=this;if(!(typeof document>`u`||this._cleanupVisibility)){var t=!1,n=function(){!e._isPaused&&document.hidden?(e._isPaused=!0,t=!0,e.Logger.info(`Game is paused as it is not in focus`)):t&&!document.hidden&&e._config.autoResumeOnFocus&&(t=!1,e._resetFrameTime=!0,e._isPaused=!1,e.Logger.info(`Game resumed as tab returned to focus`))};document.addEventListener(`visibilitychange`,n),this._cleanupVisibility=function(){document.removeEventListener(`visibilitychange`,n)}}},e.prototype.generateCanvasMouseEvent=function(e){var t=ye.unknown;e.button===0||e.buttons===1?t=ye.left:e.button===2||e.buttons===2?t=ye.right:e.button===1||e.buttons===4?t=ye.middle:e.button===3||e.buttons===8?t=ye.back:(e.button===4||e.buttons===16)&&(t=ye.forward);var n=this._viewport.clientToLogical(e.clientX,e.clientY);return{button:t,withCtrlKey:e.ctrlKey,withAltKey:e.altKey,withMetaKey:e.metaKey,withShiftKey:e.shiftKey,x:Math.round(n.x),y:Math.round(n.y)}},e.prototype.generateKeyEvent=function(e){return{key:e.key,code:e.code,repeat:e.repeat,withCtrlKey:e.ctrlKey,withAltKey:e.altKey,withMetaKey:e.metaKey,withShiftKey:e.shiftKey}},e.prototype.bindCanvasEvents=function(e){var t=this,n=!1,r=new Map,i=new Map,a=new Map,o=null,s=function(e){if(e.preventDefault(),n||t._scenes.HasModal)n=!1;else{var r=t._viewport.clientToLogical(e.clientX,e.clientY);t._ui.handlePointerMove(r.x,r.y)||(t._logger.debug(`Mouse button ${e.button} clicked at x${e.clientX}:y${e.clientY}`),t.onMouseClick&&t.onMouseClick(t.generateCanvasMouseEvent(e)))}},c=function(e){e.preventDefault()},l=function(e){e.preventDefault()},u=function(){t._isFocused=!0,t._state.isPlaying=!0,t._logger.debug(`Canvas gained focus`)},d=function(){t._isFocused=!1,t._logger.debug(`Canvas lost focus`),t._pressedKeys.clear(),t._input.clearAll(),r.clear(),i.clear(),a.clear(),t._ui.setFocus(null),t._state.isPlaying=!1},f=function(e){var n=t._viewport.clientToLogical(e.clientX,e.clientY);t._scenes.dispatchInput(e)||t._ui.handlePointerMove(n.x,n.y)},p=function(r){r.preventDefault(),n=t._ui.HasModal,typeof e.focus==`function`&&e.focus(),t._isFocused=!0,t._sounds.unlock();var a=t.generateCanvasMouseEvent(r),o=t._scenes.InputRevision;t._scenes.dispatchInput(r)?(i.set(r.button,o),n=!0):t._ui.handlePointerDown(a.x,a.y)||(t._input.setMouseButtonState(a.button,!0),t._logger.debug(`Mouse button ${r.button} held down at x${r.clientX}:y${r.clientY}`),t.onMouseDown&&t.onMouseDown(a))},m=function(e){e.preventDefault(),n||=t._ui.HasModal;var r=t.generateCanvasMouseEvent(e);t._input.setMouseButtonState(r.button,!1);var a=i.get(e.button);i.delete(e.button),a!==void 0&&a!==t._scenes.InputRevision||t._scenes.dispatchInput(e)||a!==void 0||t._ui.handlePointerUp(r.x,r.y)||(t._logger.debug(`Mouse button ${e.button} released at x${e.clientX}:y${e.clientY}`),t.onMouseUp&&t.onMouseUp(r))},h=function(e){t._sounds.unlock();var n=e.code||e.key;if(r.has(n)&&e.repeat)e.preventDefault();else{t._scenes.HasModal&&t._input.setKeyState(e.key,!0);var i=t._scenes.InputRevision;t._scenes.dispatchInput(e)?(r.set(n,i),e.preventDefault()):t._ui.HasModal?(t._input.setKeyState(e.key,!0),t._ui.handleKeyDown(e.key,e.shiftKey)&&e.key===`Tab`&&e.preventDefault()):t._input.isKeyBlocked(e.key)||(t._pressedKeys.add(e.key),t._ui.handleKeyDown(e.key,e.shiftKey)?e.key===`Tab`&&e.preventDefault():(t._input.setKeyState(e.key,!0),t.onKeyDown&&t.onKeyDown(t.generateKeyEvent(e))))}},g=function(e){if(t._pressedKeys.delete(e.key),t._input.setKeyState(e.key,!1),e.key.length===1){var n=e.key.toLowerCase(),i=e.key.toUpperCase();t._pressedKeys.delete(n),t._pressedKeys.delete(i),t._input.setKeyState(n,!1),t._input.setKeyState(i,!1)}var a=r.get(e.code||e.key),o=r.delete(e.code||e.key);o&&a!==t._scenes.InputRevision||!t._scenes.dispatchInput(e)&&!o&&!t._ui.HasModal&&t.onKeyUp&&t.onKeyUp(t.generateKeyEvent(e))},_=function(e){if(r.delete(e.code||e.key),t._pressedKeys.delete(e.key),t._input.setKeyState(e.key,!1),e.key.length===1){var n=e.key.toLowerCase(),i=e.key.toUpperCase();t._pressedKeys.delete(n),t._pressedKeys.delete(i),t._input.setKeyState(n,!1),t._input.setKeyState(i,!1)}};this._isFocused=typeof document<`u`&&document.activeElement===e,e.style&&(e.style.touchAction=`none`);var v=function(e){var n=t._scenes.InputRevision;if(t._scenes.dispatchInput(e)){for(var r=0;r<e.changedTouches.length;++r)a.set(e.changedTouches[r].identifier,n);e.preventDefault()}else{e.preventDefault(),t._sounds.unlock();for(var r=0;r<e.changedTouches.length;r+=1){var i=e.changedTouches[r],s=t._viewport.clientToLogical(i.clientX,i.clientY);o===null&&t._ui.handlePointerDown(s.x,s.y)?(o=i.identifier,t._ui.HasModal&&t._input.setTouchPoint(i.identifier,s.x,s.y,!0)):t._input.setTouchPoint(i.identifier,s.x,s.y,!0)}}},y=function(e){for(var n=0;n<e.changedTouches.length;++n){var r=a.get(e.changedTouches[n].identifier);if(r!==void 0&&r!==t._scenes.InputRevision)return!0}return!1},b=function(e){if(y(e)||t._scenes.dispatchInput(e))e.preventDefault();else{e.preventDefault();for(var n=0;n<e.changedTouches.length;n+=1){var r=e.changedTouches[n],i=t._viewport.clientToLogical(r.clientX,r.clientY);a.has(r.identifier)||(r.identifier===o?t._ui.handlePointerMove(i.x,i.y):t._input.setTouchPoint(r.identifier,i.x,i.y,!0))}}},x=function(e){var n=y(e)||t._scenes.dispatchInput(e);e.preventDefault();for(var r=0;r<e.changedTouches.length;r+=1){var i=e.changedTouches[r],s=t._viewport.clientToLogical(i.clientX,i.clientY);a.delete(i.identifier),t._input.setTouchPoint(i.identifier,s.x,s.y,!1),i.identifier===o&&(o=null,n||e.type===`touchcancel`?t._ui.cancelPointer():t._ui.handlePointerUp(s.x,s.y))}};e.addEventListener(`click`,s),e.addEventListener(`contextmenu`,c),e.addEventListener(`dblclick`,l),e.addEventListener(`focus`,u),e.addEventListener(`blur`,d),e.addEventListener(`mousemove`,f),e.addEventListener(`mousedown`,p),e.addEventListener(`mouseup`,m),e.addEventListener(`keydown`,h),e.addEventListener(`keyup`,g),e.addEventListener(`touchstart`,v,{passive:!1}),e.addEventListener(`touchmove`,b,{passive:!1}),e.addEventListener(`touchend`,x,{passive:!1}),e.addEventListener(`touchcancel`,x,{passive:!1}),typeof window<`u`&&(window.addEventListener(`blur`,d),window.addEventListener(`keyup`,_)),this._cleanupListeners.push(function(){t._isFocused=!1,typeof window<`u`&&(window.removeEventListener(`blur`,d),window.removeEventListener(`keyup`,_)),e.removeEventListener(`click`,s),e.removeEventListener(`contextmenu`,c),e.removeEventListener(`dblclick`,l),e.removeEventListener(`focus`,u),e.removeEventListener(`blur`,d),e.removeEventListener(`mousemove`,f),e.removeEventListener(`mousedown`,p),e.removeEventListener(`mouseup`,m),e.removeEventListener(`keydown`,h),e.removeEventListener(`keyup`,g),e.removeEventListener(`touchstart`,v),e.removeEventListener(`touchmove`,b),e.removeEventListener(`touchend`,x),e.removeEventListener(`touchcancel`,x)})},e.prototype.drawFocusIndicator=function(){var e=this._viewport.Canvas;if(e){var t=null;try{t=this._viewport.Canvas2DContext}catch{t=e.getContext(`2d`)}if(t&&typeof t.save==`function`){var n=this._viewport.Config.width??360,r=this._viewport.Config.height??270,i=this._isFocused?`● FOCUSED`:`○ CLICK CANVAS TO FOCUS`,a=this._isFocused?84:176,o=n-a-8;t.save(),t.lineWidth=2,t.strokeStyle=this._isFocused?`rgba(52, 211, 153, 0.55)`:`rgba(251, 191, 36, 0.75)`,t.strokeRect(1,1,n-2,r-2),t.fillStyle=this._isFocused?`rgba(6, 78, 59, 0.8)`:`rgba(120, 53, 15, 0.85)`,t.fillRect(o,8,a,20),t.strokeStyle=this._isFocused?`#34d399`:`#fbbf24`,t.lineWidth=1,t.strokeRect(o,8,a,20),t.fillStyle=this._isFocused?`#6ee7b7`:`#fde68a`,t.font=`bold 10px monospace`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillText(i,o+a/2,18.5),t.restore()}}},e.prototype.stopLoop=function(){this._loopGeneration+=1,this._rafId!==null&&typeof cancelAnimationFrame==`function`&&cancelAnimationFrame(this._rafId),this._rafId=null,this._timeoutId!==null&&(clearTimeout(this._timeoutId),this._timeoutId=null)},e.prototype.startGameLoop=function(){var e=this,t=++this._loopGeneration,n=typeof performance<`u`?performance.now():Date.now(),r=function(i){if(e._isRunning&&t===e._loopGeneration){e._rafId=null,e._timeoutId=null;var a=e._resetFrameTime?0:(i-n)/1e3;e._resetFrameTime=!1,n=i,e.step(a),e._isRunning&&t===e._loopGeneration&&(typeof requestAnimationFrame==`function`?e._rafId=requestAnimationFrame(r):e._timeoutId=setTimeout(function(){return r(Date.now())},16))}};typeof requestAnimationFrame==`function`?this._rafId=requestAnimationFrame(r):this._timeoutId=setTimeout(function(){return r(Date.now())},16)},e.prototype.isStepInterrupted=function(e){return this._isPaused||!this._isRunning||e!==this._loopGeneration},e.prototype.onMouseClick=function(e){},e.prototype.onMouseDown=function(e){},e.prototype.onMouseUp=function(e){},e.prototype.onKeyDown=function(e){},e.prototype.onKeyUp=function(e){},e}(),we={name:`Unnamed Element`,sprite:``,spriteScale:1,pos:{x:0,y:0},size:{width:10,height:10,scale:1},zIndex:0,rotation:0,flipX:!1,flipY:!1,alpha:1};function Te(e){return e===void 0&&(e={}),d(d(d({},we),e),{pos:{x:e.pos?.x??we.pos.x,y:e.pos?.y??we.pos.y},size:{width:e.size?.width??we.size.width,height:e.size?.height??we.size.height,scale:e.size?.scale??we.size.scale}})}var Ee=function(){function e(e,t,n){t===void 0&&(t=Te()),n===void 0&&(n={}),this._worldPosResolver=null,this._flashColor=`#ffffff`,this._flashRemaining=0,this._logger=e,this._config=Te(t),this._config.collisions=t.collisions??new y,this.state=d({},n),this._logger.debug(`GameElement '${this.Config.name}' initialized.`)}return Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),e.prototype.setWorldPositionResolver=function(e){this._worldPosResolver=e},e.prototype.getWorldPosition=function(){return this._config.parent&&this._worldPosResolver?this._worldPosResolver(this):{x:this._config.pos?.x??0,y:this._config.pos?.y??0}},Object.defineProperty(e.prototype,"State",{get:function(){return this.state},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsFlashing",{get:function(){return this._flashRemaining>0},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FlashColor",{get:function(){return this._flashColor},enumerable:!1,configurable:!0}),e.prototype.flash=function(e,t){e===void 0&&(e=`#ffffff`),t===void 0&&(t=.1),this._flashColor=e,this._flashRemaining=Math.max(0,t)},e.prototype.updateFlash=function(e){this._flashRemaining>0&&(this._flashRemaining=Math.max(0,this._flashRemaining-e))},e}(),et=function(){function e(){this._clips=Object.create(null),this._currentClipId=null,this._frameIndex=0,this._elapsed=0,this._isPlaying=!1,this._direction=`default`}return e.prototype.addClip=function(e){if(this._clips[e.id])throw Error(`Animation clip '${e.id}' is already registered.`);if(!e.frames.length||e.directions&&Object.values(e.directions).some(function(e){return!e.length}))throw Error(`Animation clip '${e.id}' must contain at least one frame.`);if(!Number.isFinite(e.fps)||e.fps<=0)throw Error(`Animation clip '${e.id}' fps must be greater than 0.`);for(var t=0,n=Object.entries(e.directions??{});t<n.length;t++){var r=n[t],i=r[0],a=r[1];if(!/^[a-z][a-z0-9-]*$/.test(i)||i==="default"||!Array.isArray(a)||!a.length)throw Error(`Animation clip '${e.id}' has invalid direction '${i}'.`)}for(var o=m([e.frames.length],Object.values(e.directions??{}).map(function(e){return e.length}),!0),s=new Set,c=function(t){if(!/^[a-z][a-z0-9-]*$/.test(t.id)||s.has(t.id)||!Number.isInteger(t.startFrame)||!Number.isInteger(t.endFrame)||t.startFrame<0||t.endFrame<t.startFrame||o.some(function(e){return t.endFrame>=e}))throw Error(`Animation clip '${e.id}' has invalid event window '${t.id}'.`);s.add(t.id)},l=0,u=e.events??[];l<u.length;l++)c(u[l]);this._clips[e.id]=d({loop:!0},e)},e.prototype.play=function(e,t,n){if(t===void 0&&(t=!1),n===void 0&&(n=`default`),!this._clips[e])throw Error(`Animation clip '${e}' does not exist.`);if(n!=="default"&&!this._clips[e].directions?.[n])throw Error(`Animation clip '${e}' has no direction '${n}'.`);(this._currentClipId!==e||t||this._direction!==n)&&(this._currentClipId=e,this._direction=n,this._frameIndex=0,this._elapsed=0,this._isPlaying=!0,this.emitFrameEvents()),this._isPlaying=!0},e.prototype.setDirection=function(e){if(!this._currentClipId)throw Error(`Play a clip before selecting a direction.`);this.play(this._currentClipId,!0,e)},e.prototype.stop=function(){this._isPlaying=!1},Object.defineProperty(e.prototype,"CurrentClipId",{get:function(){return this._currentClipId},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FrameIndex",{get:function(){return this._frameIndex},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentDirection",{get:function(){return this._direction},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveEvents",{get:function(){var e=this;return this._currentClipId?(this._clips[this._currentClipId].events??[]).filter(function(t){return e._frameIndex>=t.startFrame&&e._frameIndex<=t.endFrame}):[]},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentFrame",{get:function(){return this._currentClipId?this.activeFrames(this._clips[this._currentClipId])[this._frameIndex]??null:null},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPlaying",{get:function(){return this._isPlaying},enumerable:!1,configurable:!0}),e.prototype.update=function(e){var t;if(!(!this._isPlaying||!this._currentClipId||e<=0)){var n=this._clips[this._currentClipId],r=this.activeFrames(n),i=1/n.fps;for(this._elapsed+=e;this._elapsed>=i;)if(this._elapsed-=i,this._frameIndex+1<r.length)this._frameIndex+=1,this.emitFrameEvents();else if(n.loop!==!1)this._frameIndex=0,this.emitFrameEvents();else{this._isPlaying=!1,this._elapsed=0,(t=this.onComplete)==null||t.call(this,n.id);break}}},e.prototype.activeFrames=function(e){return this._direction==="default"?e.frames:e.directions[this._direction]},e.prototype.emitFrameEvents=function(){var e;if(this._currentClipId)for(var t=this._clips[this._currentClipId],n=0,r=t.events??[];n<r.length;n++){var i=r[n];i.startFrame===this._frameIndex&&((e=this.onEvent)==null||e.call(this,t.id,i,this._direction))}},e}(),tt=function(){function e(e,t){t===void 0&&(t=!1),this._tracks=[],this._cues=[],this._firedCues=new Set,this._elapsed=0,this._isPlaying=!1,this._duration=Math.max(1e-4,e),this._loop=t}return Object.defineProperty(e.prototype,"Elapsed",{get:function(){return this._elapsed},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPlaying",{get:function(){return this._isPlaying},enumerable:!1,configurable:!0}),e.prototype.addTrack=function(e){var t=m([],e.keyframes,!0).sort(function(e,t){return e.time-t.time});this._tracks.push(d(d({},e),{keyframes:t}))},e.prototype.addCue=function(e,t){this._cues.push({time:e,callback:t})},e.prototype.play=function(e){e===void 0&&(e=!0),e&&(this._elapsed=0,this._firedCues.clear()),this._isPlaying=!0},e.prototype.stop=function(){this._isPlaying=!1},e.prototype.update=function(e){var t;if(!(!this._isPlaying||e<=0)){var n=this._elapsed;this._elapsed=Math.min(this._duration,this._elapsed+e);for(var r=0;r<this._tracks.length;r+=1){var i=this._tracks[r];i.keyframes.length!==0&&(i.target[i.property]=this.sampleTrack(i.keyframes,this._elapsed))}for(var r=0;r<this._cues.length;r+=1){var a=this._cues[r];!this._firedCues.has(r)&&a.time>=n&&a.time<=this._elapsed&&(this._firedCues.add(r),a.callback())}this._elapsed>=this._duration&&(this._loop?(this._elapsed=0,this._firedCues.clear()):(this._isPlaying=!1,(t=this.onComplete)==null||t.call(this)))}},e.prototype.sampleTrack=function(e,t){if(t<=e[0].time)return e[0].value;var n=e[e.length-1];if(t>=n.time)return n.value;for(var r=0;r<e.length-1;r+=1){var i=e[r],a=e[r+1];if(t>=i.time&&t<=a.time){var o=Math.max(1e-6,a.time-i.time),s=(t-i.time)/o;return i.value+(a.value-i.value)*s}}return n.value},e}();function nt(e,t,n,r){if((e.Config.rotation??0)!==0)throw Error(`Frame regions do not support rotation on '${e.Config.name}'.`);return rt(e.getWorldPosition(),t,n,r,{flipX:e.Config.flipX,flipY:e.Config.flipY,spriteScale:e.Config.spriteScale})}function rt(e,t,n,r,i){i===void 0&&(i={});var a=i.spriteScale??1;if(!Number.isFinite(t.renderScale)||t.renderScale<=0||!Number.isFinite(a)||a<=0)throw Error(`Invalid sprite scale for frame '${t.id}/${n.id}'.`);var o=t.renderScale*a;return d(d({},r),{frameId:`${t.id}/${n.id}`,x:e.x+(i.flipX?n.pivot.x-r.x-r.width:r.x-n.pivot.x)*o,y:e.y+(i.flipY?n.pivot.y-r.y-r.height:r.y-n.pivot.y)*o,width:r.width*o,height:r.height*o})}var it=function(){function e(e,t,n){var r=this;this.element=e,this.Sheet=t,this.Player=new et,this.owner=Symbol(`frame-body`),this.frames=new Map,this.currentFrame=null,this.disposed=!1,this.initialSprite=e.Config.sprite;for(var i=0,a=t.frames;i<a.length;i++){var o=a[i];this.frames.set(`${t.id}/${o.id}`,o)}for(var s=0,c=n;s<c.length;s++){var l=c[s];if(m([l.frames],Object.values(l.directions??{}),!0).some(function(e){return e.some(function(e){return!r.frames.has(e)})}))throw Error(`Animation clip '${l.id}' references a frame outside sheet '${t.id}'.`);this.Player.addClip(l)}}return e.prototype.play=function(e,t,n){t===void 0&&(t=!1),n===void 0&&(n=`default`),this.ensureActive(),this.Player.play(e,t,n),this.syncFrame()},e.prototype.update=function(e){this.ensureActive(),this.Player.update(e),this.syncFrame()},Object.defineProperty(e.prototype,"CurrentFrameId",{get:function(){return this.Player.CurrentFrame},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FrameIndex",{get:function(){return this.Player.FrameIndex},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentDirection",{get:function(){return this.Player.CurrentDirection},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveEventIds",{get:function(){return this.Player.ActiveEvents.map(function(e){return e.id})},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"onEvent",{set:function(e){this.Player.onEvent=e},enumerable:!1,configurable:!0}),e.prototype.setDirection=function(e){this.ensureActive(),this.Player.setDirection(e),this.syncFrame()},Object.defineProperty(e.prototype,"WorldRegions",{get:function(){var e=this;return this.ensureActive(),this.currentFrame?this.currentFrame.regions.filter(function(e){return e.enabled!==!1}).map(function(t){return nt(e.element,e.Sheet,e.currentFrame,t)}):[]},enumerable:!1,configurable:!0}),e.prototype.dispose=function(){var e;this.disposed||=((e=this.element.Config.collisions)==null||e.replaceOwnedBoxes(this.owner,[]),this.element.Config.sprite===this.Player.CurrentFrame&&(this.element.Config.sprite=this.initialSprite),this.Player.stop(),this.currentFrame=null,!0)},e.prototype.ensureActive=function(){if(this.disposed)throw Error(`FrameAnimationController is disposed.`)},e.prototype.syncFrame=function(){var e=this,t,n=this.Player.CurrentFrame;if(n){var r=this.frames.get(n);if(!r)throw Error(`Unknown managed sprite frame '${n}'.`);var i=r.regions.filter(function(e){return e.role===`body`&&e.enabled!==!1}).map(function(t){var n=nt(e.element,e.Sheet,r,t),i=e.element.getWorldPosition();return new g(e.element,{xOffset:n.x-i.x,yOffset:n.y-i.y,width:n.width,height:n.height,color:`#22c55e`})});(t=this.element.Config.collisions)==null||t.replaceOwnedBoxes(this.owner,i),this.element.Config.sprite=n,this.currentFrame=r}},e}();(function(){function e(e,t){if(this.onTransition=new ce,this._states=new Map,this._current=null,this._elapsed=0,this._context=e,t)for(var n=0,r=Object.keys(t);n<r.length;n++){var i=r[n],a=t[i];a&&this._states.set(i,a)}}return Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"StateElapsed",{get:function(){return this._elapsed},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Context",{get:function(){return this._context},enumerable:!1,configurable:!0}),e.prototype.addState=function(e,t){return this._states.set(e,t),this},e.prototype.setState=function(e,t){var n,r,i;t===void 0&&(t=!1);var a=this._states.get(e);if(!a)throw Error(`State '${e}' is not registered in StateMachine.`);if(!t&&this._current===e||!t&&a.canEnter&&!a.canEnter(this._current,this._context))return!1;var o=this._current;return o!==null&&((r=(n=this._states.get(o))?.onExit)==null||r.call(n,e,this._context)),this._current=e,this._elapsed=0,(i=a.onEnter)==null||i.call(a,o,this._context),this.onTransition.emit({from:o,to:e}),!0},e.prototype.update=function(e){var t,n;this._current!==null&&(this._elapsed+=e,(n=(t=this._states.get(this._current))?.onUpdate)==null||n.call(t,e,this._context,this._elapsed))},e})(),function(){function e(e){this._free=[],this._active=new Set,this._create=e.create,this._reset=e.reset,this._maxSize=e.maxSize??1/0;for(var t=Math.min(e.initialSize??0,this._maxSize),n=0;n<t;n+=1)this._free.push(this._create())}return Object.defineProperty(e.prototype,"ActiveCount",{get:function(){return this._active.size},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"AvailableCount",{get:function(){return this._free.length},enumerable:!1,configurable:!0}),e.prototype.acquire=function(){var e,t;if(this._free.length>0)t=this._free.pop();else if(this._active.size+this._free.length<this._maxSize)t=this._create();else return null;return(e=this._reset)==null||e.call(this,t),this._active.add(t),t},e.prototype.release=function(e){var t;return this._active.delete(e)?((t=this._reset)==null||t.call(this,e),this._free.push(e),!0):!1},e.prototype.releaseAll=function(){for(var e=0,t=Array.from(this._active);e<t.length;e++){var n=t[e];this.release(n)}},e.prototype.forEachActive=function(e){this._active.forEach(function(t){return e(t)})},e}(),function(){function e(e){this.onChange=new ce,this._data=new Map,this._watchers=new Map,e&&this.fromJSON(e)}return e.prototype.get=function(e,t){return this._data.has(e)?this._data.get(e):t},e.prototype.has=function(e){return this._data.has(e)},e.prototype.set=function(e,t){var n=this._data.get(e);return this._data.set(e,t),Object.is(n,t)||this.notify(e,t,n),t},e.prototype.increment=function(e,t){t===void 0&&(t=1);var n=this.get(e,0),r=(typeof n==`number`?n:0)+t;return this.set(e,r)},e.prototype.delete=function(e){if(!this._data.has(e))return!1;var t=this._data.get(e);return this._data.delete(e),this.notify(e,void 0,t),!0},e.prototype.watch=function(e,t){var n=this._watchers.get(e);return n||(n=new Set,this._watchers.set(e,n)),n.add(t),function(){n?.delete(t)}},e.prototype.toJSON=function(){var e={};return this._data.forEach(function(t,n){e[n]=t}),e},e.prototype.fromJSON=function(e){this._data.clear();for(var t=0,n=Object.entries(e);t<n.length;t++){var r=n[t],i=r[0],a=r[1];this._data.set(i,a)}},e.prototype.notify=function(e,t,n){this.onChange.emit({key:e,value:t,previous:n});var r=this._watchers.get(e);r&&r.forEach(function(e){return e(t,n)})},e}(),function(){function e(e){e===void 0&&(e={}),this._lights=new Map,this._lightmap=null,this.ambientColor=e.ambientColor??`#050814`,this.ambientAlpha=Math.min(1,Math.max(0,e.ambientAlpha??.7))}return e.prototype.addLight=function(e){var t=d({color:`#ffaa44`,intensity:1,enabled:!0},e);return this._lights.set(t.id,t),t},e.prototype.getLight=function(e){return this._lights.get(e)},e.prototype.removeLight=function(e){return this._lights.delete(e)},e.prototype.clear=function(){this._lights.clear()},Object.defineProperty(e.prototype,"Lights",{get:function(){return Array.from(this._lights.values())},enumerable:!1,configurable:!0}),e.prototype.draw=function(e,t){var n=e.Config.width??360,r=e.Config.height??270;if(e.NativeSurface){var i=Array.from(this._lights.values()).filter(function(e){return e.enabled!==!1&&e.radius>0}).map(function(e){var n=t?t.worldToScreen(e):e;return{x:n.x,y:n.y,radius:e.radius*(t?.zoom??1),intensity:Math.min(1,Math.max(0,e.intensity??1)),color:e.color||`#000000`}});e.NativeSurface.lighting(this.ambientColor,this.ambientAlpha,i)}else{var a=e.Canvas2DContext;if(typeof document<`u`&&typeof document.createElement==`function`){this._lightmap||=document.createElement(`canvas`),this._lightmap.width!==n&&(this._lightmap.width=n),this._lightmap.height!==r&&(this._lightmap.height=r);var o=this._lightmap.getContext(`2d`);if(o){o.clearRect(0,0,n,r),o.globalCompositeOperation=`source-over`,o.globalAlpha=this.ambientAlpha,o.fillStyle=this.ambientColor,o.fillRect(0,0,n,r),o.globalCompositeOperation=`destination-out`,o.globalAlpha=1;for(var i=Array.from(this._lights.values()),s=0;s<i.length;s+=1){var c=i[s];if(!(c.enabled===!1||c.radius<=0)&&(!t||t.isVisible({x:c.x-c.radius,y:c.y-c.radius,width:c.radius*2,height:c.radius*2}))){var l=t?t.worldToScreen({x:c.x,y:c.y}):{x:c.x,y:c.y},u=t?c.radius*t.zoom:c.radius,d=Math.min(1,Math.max(0,c.intensity??1)),f=o.createRadialGradient(l.x,l.y,0,l.x,l.y,u);f.addColorStop(0,`rgba(0,0,0,${d})`),f.addColorStop(1,`rgba(0,0,0,0)`),o.fillStyle=f,o.beginPath(),o.arc(l.x,l.y,u,0,Math.PI*2),o.fill()}}a.save(),a.drawImage(this._lightmap,0,0,n,r),e.setBlendMode(`additive`);for(var s=0;s<i.length;s+=1){var c=i[s];if(!(c.enabled===!1||c.radius<=0||!c.color)&&(!t||t.isVisible({x:c.x-c.radius,y:c.y-c.radius,width:c.radius*2,height:c.radius*2}))){var p=t?t.worldToScreen({x:c.x,y:c.y}):{x:c.x,y:c.y},u=t?c.radius*t.zoom:c.radius;a.globalAlpha=.22*(c.intensity??1),a.fillStyle=c.color,a.beginPath(),a.arc(p.x,p.y,u*.65,0,Math.PI*2),a.fill()}}e.setBlendMode(`normal`),a.restore();return}}a.save(),a.globalAlpha=this.ambientAlpha,a.fillStyle=this.ambientColor,a.fillRect(0,0,n,r),a.restore()}},e.prototype.dispose=function(){this._lightmap=null,this._lights.clear()},e}(),function(){function e(e,t){e===void 0&&(e=`en`),t===void 0&&(t=`en`),this._locales=new Map,this._currentLocale=`en`,this._fallbackLocale=`en`,this._currentLocale=e,this._fallbackLocale=t}return Object.defineProperty(e.prototype,"Locale",{get:function(){return this._currentLocale},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FallbackLocale",{get:function(){return this._fallbackLocale},enumerable:!1,configurable:!0}),e.prototype.loadLocale=function(e,t){var n=this._locales.get(e)??{};this._locales.set(e,d(d({},n),t))},e.prototype.setLocale=function(e){this._currentLocale=e},e.prototype.setFallbackLocale=function(e){this._fallbackLocale=e},e.prototype.has=function(e){return this.resolve(this._currentLocale,e)!==null||this.resolve(this._fallbackLocale,e)!==null},e.prototype.t=function(e,t){return t===void 0&&(t={}),(this.resolve(this._currentLocale,e)??this.resolve(this._fallbackLocale,e)??e).replace(/\{(\w+)\}/g,function(e,n){return t[n]===void 0?`{${n}}`:String(t[n])})},e.prototype.resolve=function(e,t){var n=this._locales.get(e);if(!n)return null;if(typeof n[t]==`string`)return n[t];for(var r=t.split(`.`),i=n,a=0;a<r.length;a+=1){if(!i||typeof i==`string`)return null;i=i[r[a]]}return typeof i==`string`?i:null},e}(),function(){function e(e){e===void 0&&(e={}),this._driftX=0,this._driftY=0,this.scrollFactorX=e.scrollFactorX??.5,this.scrollFactorY=e.scrollFactorY??.5,this.autoScrollX=e.autoScrollX??0,this.autoScrollY=e.autoScrollY??0,this.tileWidth=e.tileWidth??256,this.tileHeight=e.tileHeight??256,this.repeatX=e.repeatX??!0,this.repeatY=e.repeatY??!1,this.sourceId=e.sourceId,this.onDrawTile=e.onDrawTile}return e.prototype.update=function(e){this._driftX+=this.autoScrollX*e,this._driftY+=this.autoScrollY*e},e.prototype.computeOffset=function(e,t,n){t===void 0&&(t=this.tileWidth),n===void 0&&(n=this.tileHeight);var r=e?e.x-e.viewportWidth/2:0,i=e?e.y-e.viewportHeight/2:0,a=-r*this.scrollFactorX+this._driftX,o=-i*this.scrollFactorY+this._driftY,s=function(e,t){return t>0?(e%t+t)%t-t:e};return{x:this.repeatX?s(a,t):a,y:this.repeatY?s(o,n):o}},e.prototype.draw=function(e,t,n){var r=e.Canvas2DContext;if(r){var i=this.sourceId&&n?n.getSource(this.sourceId):null,a=i&&i.naturalWidth||this.tileWidth,o=i&&i.naturalHeight||this.tileHeight;if(!(a<=0||o<=0))for(var s=this.computeOffset(t,a,o),c=s.x,l=s.y,u=e.Config.width??360,d=e.Config.height??360,f=this.repeatX?u:c+a,p=this.repeatY?d:l+o,m=l;m<p;m+=o){for(var h=c;h<f&&(i?r.drawImage(i,h,m,a,o):this.onDrawTile&&this.onDrawTile(r,h,m,a,o),this.repeatX);h+=a);if(!this.repeatY)break}}},e}(),function(){function e(e){e===void 0&&(e={});var t=this;this._config={maxParticles:Math.max(1,e.maxParticles??100),lifetime:Math.max(.01,e.lifetime??.5),minSpeed:e.minSpeed??40,maxSpeed:e.maxSpeed??120,gravityY:e.gravityY??0,size:e.size??4,color:e.color??`#fbbf24`},this._pool=Array.from({length:this._config.maxParticles},function(){return{active:!1,x:0,y:0,vx:0,vy:0,age:0,lifetime:t._config.lifetime}})}return Object.defineProperty(e.prototype,"ActiveCount",{get:function(){for(var e=0,t=0;t<this._pool.length;t+=1)this._pool[t].active&&(e+=1);return e},enumerable:!1,configurable:!0}),e.prototype.emit=function(e,t,n){n===void 0&&(n=10);for(var r=0,i=0;i<this._pool.length&&r<n;i+=1){var a=this._pool[i];if(!a.active){var o=Math.random()*Math.PI*2,s=this._config.minSpeed+Math.random()*(this._config.maxSpeed-this._config.minSpeed);a.active=!0,a.x=e,a.y=t,a.vx=Math.cos(o)*s,a.vy=Math.sin(o)*s,a.age=0,a.lifetime=this._config.lifetime,r+=1}}},e.prototype.update=function(e){if(!(e<=0))for(var t=0;t<this._pool.length;t+=1){var n=this._pool[t];n.active&&(n.age+=e,n.age>=n.lifetime?n.active=!1:(n.vy+=this._config.gravityY*e,n.x+=n.vx*e,n.y+=n.vy*e))}},e.prototype.draw=function(e){var t=e.Canvas2DContext,n=t.globalAlpha;t.fillStyle=this._config.color;for(var r=this._config.size/2,i=0;i<this._pool.length;i+=1){var a=this._pool[i];a.active&&(t.globalAlpha=Math.max(0,1-a.age/a.lifetime),t.fillRect(a.x-r,a.y-r,this._config.size,this._config.size))}t.globalAlpha=n},e}(),function(){function e(){}return e.findPath=function(e,t,n){var r=n.columns,i=n.rows,a=n.isWalkable,o=n.allowDiagonal,s=o!==void 0&&o,c=function(e,t){return e>=0&&e<r&&t>=0&&t<i};if(!c(e.x,e.y)||!c(t.x,t.y)||!a(t.x,t.y))return[];for(var l=function(e,t){return`${e},${t}`},u=new Set([l(e.x,e.y)]),f=new Map,p=new Map([[l(e.x,e.y),0]]),m=new Map([[l(e.x,e.y),Math.abs(t.x-e.x)+Math.abs(t.y-e.y)]]),h=new Map([[l(e.x,e.y),d({},e)]]),g=s?[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1},{x:1,y:1},{x:1,y:-1},{x:-1,y:1},{x:-1,y:-1}]:[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];u.size>0;){for(var _=``,v=1/0,y=Array.from(u),b=0;b<y.length;b+=1){var x=y[b],S=m.get(x)??1/0;S<v&&(v=S,_=x)}var C=h.get(_);if(C.x===t.x&&C.y===t.y){for(var w=[C],T=_;f.has(T);){var E=f.get(T);w.unshift(E),T=l(E.x,E.y)}return w}u.delete(_);for(var D=p.get(_)??1/0,b=0;b<g.length;b+=1){var O=C.x+g[b].x,k=C.y+g[b].y;if(c(O,k)&&a(O,k)){var A=g[b].x!==0&&g[b].y!==0?Math.SQRT2:1,j=l(O,k),M=D+A;M<(p.get(j)??1/0)&&(f.set(j,C),h.set(j,{x:O,y:k}),p.set(j,M),m.set(j,M+Math.hypot(t.x-O,t.y-k)),u.add(j))}}}return[]},e}(),function(){function e(){}return e.load=function(e,t,n,r){return f(this,void 0,void 0,function(){var i,a,o,s,c,l,u,d,f,m,h,d,g,m,h;return p(this,function(p){switch(p.label){case 0:if(i=Object.entries(e.images??{}),a=Object.entries(e.sounds??{}),o=i.length+a.length,s=0,c=function(){var e={loaded:s,total:o,progress:o===0?1:s/o};return r?.(e),e},o===0)return[2,c()];for(l=[],u=e.version?{cacheBust:e.version,cacheBustParam:e.cacheBustParam}:void 0,d=0;d<i.length;d+=1)f=i[d],m=f[0],h=f[1],t.addSource(m,h,u),l.push(t.preload(m).then(function(){s+=1,c()}));for(d=0;d<a.length;d+=1)g=a[d],m=g[0],h=g[1],n.addSource(m,h,u),l.push(n.preload(m).then(function(){s+=1,c()}));return[4,Promise.all(l)];case 1:return p.sent(),[2,{loaded:s,total:o,progress:s/o}]}})})},e}(),function(){function e(e,t,n){t===void 0&&(t=1);var r=this;this._memoryFallback=new Map,this._prefix=`${e}:save:`,this._schemaVersion=t,this._storage=n||(typeof window<`u`&&window.localStorage?window.localStorage:{getItem:function(e){return r._memoryFallback.get(e)??null},setItem:function(e,t){r._memoryFallback.set(e,t)},removeItem:function(e){r._memoryFallback.delete(e)}})}return e.prototype.save=function(e,t){var n={version:this._schemaVersion,savedAt:new Date().toISOString(),data:t};return this._storage.setItem(`${this._prefix}${e}`,JSON.stringify(n)),n},e.prototype.load=function(e,t){t===void 0&&(t={});var n=this._storage.getItem(`${this._prefix}${e}`);if(!n)return null;for(var r=JSON.parse(n),i=typeof r.version==`number`?r.version:0,a=r.data;i<this._schemaVersion;){var o=t[i];if(!o)throw Error(`No save migration found for version ${i}.`);a=o(a),i+=1}if(i>this._schemaVersion)throw Error(`Unsupported save version ${i}.`);return{version:this._schemaVersion,savedAt:r.savedAt,data:a}},e.prototype.delete=function(e){this._storage.removeItem(`${this._prefix}${e}`)},e}(),function(){function e(e){this.onUpdate=new ce,this._timerId=null,this._latestResult=null,this.currentVersion=e.currentVersion,this.versionUrl=e.versionUrl??`./version.json`,this.pollIntervalMs=e.pollIntervalMs??0,this._onUpdateAvailable=e.onUpdateAvailable,this._fetcher=e.fetcher??(typeof fetch==`function`?fetch.bind(globalThis):null)}return Object.defineProperty(e.prototype,"LatestResult",{get:function(){return this._latestResult},enumerable:!1,configurable:!0}),e.prototype.check=function(){var e;return f(this,void 0,void 0,function(){var t,n,r,i;return p(this,function(a){switch(a.label){case 0:if(!this._fetcher)throw Error(`fetch API is not available in this environment.`);return t=c(this.versionUrl,String(Date.now()),`_t`),[4,this._fetcher(t,{cache:`no-store`,headers:{"Cache-Control":`no-cache`}})];case 1:if(!(n=a.sent()).ok)throw Error(`Failed to check version from '${this.versionUrl}' (HTTP ${n.status}).`);return[4,n.json()];case 2:if(!(r=a.sent())||typeof r.version!=`string`||r.version.length===0)throw Error(`Invalid version payload from '${this.versionUrl}': missing string 'version'.`);return i={updateAvailable:r.version!==this.currentVersion,currentVersion:this.currentVersion,latestVersion:r.version,info:r},this._latestResult=i,i.updateAvailable&&((e=this._onUpdateAvailable)==null||e.call(this,i),this.onUpdate.emit(i)),[2,i]}})})},e.prototype.start=function(e){var t=this;e===void 0&&(e=!1),e&&this.check().catch(function(){}),this.pollIntervalMs>0&&this._timerId===null&&(this._timerId=setInterval(function(){t.check().catch(function(){})},this.pollIntervalMs))},e.prototype.stop=function(){this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null)},e.prototype.dispose=function(){this.stop(),this.onUpdate.clear()},e.reloadApp=function(e){return e===void 0&&(e=!0),f(this,void 0,void 0,function(){var t;return p(this,function(n){switch(n.label){case 0:if(typeof window>`u`)return[2];if(!(e&&`caches`in window&&window.caches))return[3,5];n.label=1;case 1:return n.trys.push([1,4,,5]),[4,window.caches.keys()];case 2:return t=n.sent(),[4,Promise.all(t.map(function(e){return window.caches.delete(e)}))];case 3:case 4:return n.sent(),[3,5];case 5:return window.location.reload(),[2]}})})},e}();function at(e){if(!e||![`orthogonal`,`isometric`].includes(e.orientation)||!Number.isSafeInteger(e.columns)||e.columns<=0||!Number.isSafeInteger(e.rows)||e.rows<=0||!Number.isSafeInteger(e.columns*e.rows)||!Number.isSafeInteger(e.tileWidth)||e.tileWidth<=0||!Number.isSafeInteger(e.tileHeight)||e.tileHeight<=0||!Number.isFinite(e.origin?.x)||!Number.isFinite(e.origin?.y)||!Number.isSafeInteger(e.elevationStepPixels)||e.elevationStepPixels<=0||!Array.isArray(e.elevationSteps)||e.elevationSteps.length!==e.columns*e.rows||e.elevationSteps.some(function(e){return!Number.isSafeInteger(e)||e<0})||e.orientation===`isometric`&&e.tileWidth!==2*e.tileHeight)throw Error(`Invalid elevated grid geometry.`)}function ot(e,t,n){if(!Number.isInteger(t)||!Number.isInteger(n)||t<0||n<0||t>=e.columns||n>=e.rows)throw RangeError(`Grid cell (${t}, ${n}) is out of bounds.`);return e.elevationSteps[n*e.columns+t]}function st(e,t,n){var r=ot(e,t,n)*e.elevationStepPixels;return e.orientation===`isometric`?{x:e.origin.x+(t-n)*e.tileWidth/2,y:e.origin.y+(t+n)*e.tileHeight/2-r}:{x:e.origin.x+t*e.tileWidth,y:e.origin.y+n*e.tileHeight-r}}function ct(e,t,n){var r=st(e,t,n);return{x:r.x+(e.orientation===`orthogonal`?e.tileWidth/2:0),y:r.y+e.tileHeight/2}}function lt(e,t,n){if(e.orientation===`orthogonal`)return{col:Math.floor((t-e.origin.x)/e.tileWidth),row:Math.floor((n-e.origin.y)/e.tileHeight)};var r=(t-e.origin.x)/(e.tileWidth/2),i=(n-e.origin.y)/(e.tileHeight/2);return{col:Math.floor((r+i)/2),row:Math.floor((i-r)/2)}}function ut(e,t,n){if(!Number.isFinite(t)||!Number.isFinite(n))throw Error(`Pick coordinates must be finite world pixels.`);at(e);for(var r=lt(e,t,n),i=[],a=1e-9,o=0;o<e.rows;o++)for(var s=0;s<e.columns;s++){var c=st(e,s,o);(e.orientation===`orthogonal`?t>=c.x-a&&t<=c.x+e.tileWidth+a&&n>=c.y-a&&n<=c.y+e.tileHeight+a:Math.abs((t-c.x)/(e.tileWidth/2))+Math.abs((n-c.y-e.tileHeight/2)/(e.tileHeight/2))<=1+a)&&i.push({cell:{col:s,row:o,elevationSteps:ot(e,s,o),surface:`top`},depth:ct(e,s,o).y})}if(!i.length)return null;if(i.every(function(e){return e.cell.elevationSteps===i[0].cell.elevationSteps})){var l=i.find(function(e){return e.cell.col===r.col&&e.cell.row===r.row});if(l)return l.cell}return i.sort(function(e,t){return t.depth-e.depth||t.cell.row-e.cell.row||t.cell.col-e.cell.col}),i[0].cell}function dt(e,t,n){var r=ut(e,t,n),i=[];if(r&&i.push({pick:r,depth:ct(e,r.col,r.row).y,rank:1}),e.orientation===`isometric`)for(var a=0;a<e.rows;a++)for(var o=0;o<e.columns;o++)for(var s=ot(e,o,a),c=st(e,o,a),l=0,u=[[`west`,o-1,a],[`east`,o,a+1]];l<u.length;l++){var d=u[l],f=d[0],p=d[1],m=d[2],h=(s-(p<0||m>=e.rows?0:ot(e,p,m)))*e.elevationStepPixels;if(!(h<=0)){var g=f===`west`?{x:c.x-e.tileWidth/2,y:c.y+e.tileHeight/2}:{x:c.x,y:c.y+e.tileHeight},_=f===`west`?{x:c.x,y:c.y+e.tileHeight}:{x:c.x+e.tileWidth/2,y:c.y+e.tileHeight/2},v=function(e,t,n,r){return(r.x-n.x)*(t-n.y)-(r.y-n.y)*(e-n.x)},y=v(t,n,g,_),b=v(t,n,{x:g.x,y:g.y+h},{x:_.x,y:_.y+h});t>=Math.min(g.x,_.x)-1e-9&&t<=Math.max(g.x,_.x)+1e-9&&y>=-1e-9&&b<=1e-9&&i.push({pick:{col:o,row:a,elevationSteps:s,surface:f},depth:ct(e,o,a).y,rank:0})}}return i.sort(function(e,t){return t.depth-e.depth||t.rank-e.rank||t.pick.row-e.pick.row||t.pick.col-e.pick.col}),i[0]?.pick??null}function ft(e,t,n){if(!Number.isSafeInteger(e)||!Number.isSafeInteger(t)||![0,1,2,3].includes(n))throw Error(`Invalid footprint offset or quarter-turn.`);switch(n){case 0:return{dx:e,dy:t};case 1:return{dx:-t||0,dy:e};case 2:return{dx:-e||0,dy:-t||0};case 3:return{dx:t,dy:-e||0}}}function pt(e,t,n){if(!Number.isSafeInteger(e.col)||!Number.isSafeInteger(e.row)||!Array.isArray(t)||!t.length)throw Error(`Invalid footprint anchor or cells.`);var r=new Set;return t.map(function(t){if(!t||typeof t.solid!=`boolean`||typeof t.interaction!=`boolean`)throw Error(`Invalid footprint cell flags.`);var i=ft(t.dx,t.dy,n),a=e.col+i.dx,o=e.row+i.dy;if(!Number.isSafeInteger(a)||!Number.isSafeInteger(o)||r.has(`${a},${o}`))throw Error(`Duplicate or unsafe rotated footprint cell.`);return r.add(`${a},${o}`),{col:a,row:o,solid:t.solid,interaction:t.interaction}})}var mt=function(e){u(t,e);function t(t,n,r){r===void 0&&(r={});var i=e.call(this,t,n,r)||this;return i.animation=null,i.staticBodyOwner=Symbol(`managed-static-body`),i.frameSheets=new Map,i.staticFrameKey=null,i}return t.prototype.onUpdate=function(e,t){this.animation?this.animation.update(t):this.syncStaticBody()},t.prototype.configureManagedFrames=function(e){this.frameSheets=new Map(e.map(function(e){return[e.id,e]})),this.staticFrameKey=null,this.animation||this.syncStaticBody()},t.prototype.playManagedAnimation=function(e,t,n,r){var i=this,a,o;n===void 0&&(n=!1),r===void 0&&(r=`default`),this.animation?.Sheet.id===e.id&&this.animation.Player.CurrentClipId===t.id?this.animation.play(t.id,n,r):((a=this.animation)==null||a.dispose(),(o=this.Config.collisions)==null||o.replaceOwnedBoxes(this.staticBodyOwner,[]),this.staticFrameKey=null,this.animation=new it(this,e,[t]),this.animation.onEvent=function(e,t){return i.onAnimationEvent?.call(i,t.id)},this.animation.play(t.id,!1,r),this.Config.collisions.Active=!0)},t.prototype.setManagedFrame=function(e){var t;(t=this.animation)==null||t.dispose(),this.animation=null,this.Config.sprite=e,this.staticFrameKey=null,this.syncStaticBody()},Object.defineProperty(t.prototype,"CurrentManagedClipId",{get:function(){return this.animation?.Player.CurrentClipId??null},enumerable:!1,configurable:!0}),t.prototype.syncStaticBody=function(){var e=this,t,n=this.Config.sprite??``,r=`${n}|${this.Config.spriteScale??1}|${this.Config.flipX??!1}|${this.Config.flipY??!1}`;if(r!==this.staticFrameKey){var i=n.indexOf(`/`),a=this.frameSheets.get(n.slice(0,i)),o=a?.frames.find(function(e){return e.id===n.slice(i+1)}),s=this.getWorldPosition(),c=a&&o?o.regions.filter(function(e){return e.role===`body`&&e.enabled!==!1}).map(function(t){var n=nt(e,a,o,t);return new g(e,{xOffset:n.x-s.x,yOffset:n.y-s.y,width:n.width,height:n.height,color:`#22c55e`})}):[];(t=this.Config.collisions)==null||t.replaceOwnedBoxes(this.staticBodyOwner,c),c.length&&(this.Config.collisions.Active=!0),this.staticFrameKey=r}},t.prototype.onDraw=function(e,t){if(this.Config.sprite)return e.Viewport.drawElement(this);var n=this.getWorldPosition(),r=this.Config.size,i=typeof this.State.color==`string`?this.State.color:`#38bdf8`;e.Viewport.drawRect(n.x,n.y,r.width*r.scale,r.height*r.scale,i)},t}(Ee);(function(){function e(){this._factories=Object.create(null)}return e.prototype.register=function(e,t){if(this._factories[e])throw Error(`Prefab '${e}' is already registered.`);this._factories[e]=t},e.prototype.has=function(e){return!!this._factories[e]},e.prototype.create=function(e,t,n,r){r===void 0&&(r={});var i=this._factories[e];if(!i)throw Error(`Prefab '${e}' is not registered.`);return i(t,d(d({},n),{type:e}),r)},e})();var ht=function(){function e(e,t){this.Timers=new le,this.Tweens=new ue,this._map=null,this._camera=null,this._objectDefinitions=new Map,this._visualBehaviors=new Map,this._objectVisualBehaviors=new Map,this._visualPhysics=new Map,this._visualCollision=new x,this._visualBehaviorsActive=!1,this._logger=e,this._config=d({depthSort:!1},t),this._elements=new ee(e)}return e.prototype.clearClocks=function(){this.Timers.clear(),this.Tweens.clear()},Object.defineProperty(e.prototype,"Id",{get:function(){return this._config.id},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Elements",{get:function(){return this._elements},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Logger",{get:function(){return this._logger},enumerable:!1,configurable:!0}),e.prototype.addVisualBehavior=function(e){if(this._visualBehaviors.has(e.Id)||e.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${e.Id}' in scene '${this.Id}'.`);this._visualBehaviors.set(e.Id,e),this._visualBehaviorsActive&&e.enter()},e.prototype.getVisualBehavior=function(e){return this._visualBehaviors.get(e)},e.prototype.emitVisualSignal=function(e,t){if(this._visualBehaviorsActive){for(var n=0,r=Array.from(this._visualBehaviors.values());n<r.length;n++){var i=r[n];i.emit(e)}if(t){this.pruneObjectVisualBehaviors();for(var a=0,o=Array.from(this._objectVisualBehaviors.get(t)?.values()??[]);a<o.length;a++){var i=o[a].runner;i.emit(e)}}}},e.prototype.addObjectVisualBehavior=function(e,t){var n=this._elements.get(e),r=this._objectVisualBehaviors.get(e)??new Map;if(r.has(t.Id)||t.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${t.Id}' on '${e}'.`);r.set(t.Id,{element:n,runner:t}),this._objectVisualBehaviors.set(e,r),this._visualBehaviorsActive&&t.enter()},e.prototype.getObjectVisualBehavior=function(e,t){return this.pruneObjectVisualBehaviors(),this._objectVisualBehaviors.get(e)?.get(t)?.runner},e.prototype.addVisualPhysics=function(e,t){var n=this._elements.get(e);if(!(n instanceof mt)||this._visualPhysics.has(e)||!t||Object.entries(t).some(function(e){var t=e[0],n=e[1];return![`vx`,`vy`,`gravityX`,`gravityY`,`frictionX`,`frictionY`,`bounce`,`maxSpeedX`,`maxSpeedY`,`solidMask`].includes(t)||typeof n!=`number`||!Number.isFinite(n)})||[`frictionX`,`frictionY`,`maxSpeedX`,`maxSpeedY`].some(function(e){return t[e]!==void 0&&t[e]<0})||t.bounce!==void 0&&(t.bounce<0||t.bounce>1)||t.solidMask!==void 0&&(!Number.isSafeInteger(t.solidMask)||t.solidMask<0||t.solidMask>0xffffffff))throw Error(`Scene '${this.Id}': invalid visual physics owner '${e}'.`);this._visualPhysics.set(e,{element:n,body:new S(t),onFloor:!1})},e.prototype.setVisualVelocity=function(e,t,n){this.pruneVisualPhysics();var r=this._visualPhysics.get(e)?.body;if(!r||t===void 0&&n===void 0||t!==void 0&&!Number.isFinite(t)||n!==void 0&&!Number.isFinite(n))throw Error(`Scene '${this.Id}': unavailable visual body '${e}'.`);t!==void 0&&(r.vx=t),n!==void 0&&(r.vy=n)},e.prototype.jumpVisualObject=function(e,t){this.pruneVisualPhysics();var n=this._visualPhysics.get(e);if(!n||!Number.isFinite(t)||t<=0)throw Error(`Scene '${this.Id}': unavailable jump body '${e}'.`);return n.onFloor?(n.body.vy=-t,n.onFloor=!1,!0):!1},e.prototype.getVisualPhysics=function(e){this.pruneVisualPhysics();var t=this._visualPhysics.get(e);return t?{vx:t.body.vx,vy:t.body.vy,onFloor:t.onFloor}:void 0},e.prototype.pruneVisualPhysics=function(){for(var e=0,t=Array.from(this._visualPhysics);e<t.length;e++){var n=t[e],r=n[0],i=n[1];this._elements.has(r)&&this._elements.get(r)===i.element||this._visualPhysics.delete(r)}},e.prototype.pruneObjectVisualBehaviors=function(){for(var e=0,t=Array.from(this._objectVisualBehaviors);e<t.length;e++){for(var n=t[e],r=n[0],i=n[1],a=this._elements.has(r)?this._elements.get(r):null,o=0,s=Array.from(i);o<s.length;o++){var c=s[o],l=c[0],u=c[1];a!==u.element&&(u.runner.dispose(),i.delete(l))}i.size||this._objectVisualBehaviors.delete(r)}},e.prototype.activateVisualBehaviors=function(){if(!this._visualBehaviorsActive){this._visualBehaviorsActive=!0;for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.enter()}this.pruneObjectVisualBehaviors();for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.enter()}}},e.prototype.deactivateVisualBehaviors=function(){this._visualBehaviorsActive=!1;for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.leave()}for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.leave()}},e.prototype.tickVisualBehaviors=function(e){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(var t=0,n=Array.from(this._visualBehaviors.values());t<n.length;t++){var r=n[t];if(!this._visualBehaviorsActive)break;r.tick(e)}for(var i=0,a=Array.from(this._objectVisualBehaviors.values());i<a.length;i++)for(var o=a[i],s=0,c=Array.from(o.values());s<c.length;s++){var r=c[s].runner;if(!this._visualBehaviorsActive)return;r.tick(e)}}},e.prototype.captureVisualContacts=function(){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];if(!this._visualBehaviorsActive)break;n.captureContacts()}for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;if(!this._visualBehaviorsActive)return;n.captureContacts()}}},e.prototype.disposeVisualBehaviors=function(){this.deactivateVisualBehaviors();for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.dispose()}this._visualBehaviors.clear();for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.dispose()}this._objectVisualBehaviors.clear(),this._visualPhysics.clear()},Object.defineProperty(e.prototype,"Map",{get:function(){return this._map},enumerable:!1,configurable:!0}),e.prototype.setMap=function(e){this._map&&this._map!==e&&this._map.dispose(),this._map=e},Object.defineProperty(e.prototype,"Camera",{get:function(){return this._camera},enumerable:!1,configurable:!0}),e.prototype.setCamera=function(e){this._camera=e},e.prototype.pickMapSurface=function(e,t){if(!this._map)return null;var n=this._camera?.screenToWorld({x:e,y:t})??{x:e,y:t};return this._map.pickSurface(n.x,n.y)},e.prototype.registerObjectDefinition=function(e){if(e.schemaVersion!==1||this._objectDefinitions.has(e.id)||!e.footprint.length)throw Error(`Invalid or duplicate managed object definition '${e.id}'.`);this._objectDefinitions.set(e.id,d(d({},e),{footprint:e.footprint.map(function(e){return d({},e)})}))},e.prototype.getObjectDefinition=function(e){return this._objectDefinitions.get(e)},e.prototype.occupantsAt=function(e,t){for(var n=[],r=0,i=this._elements.All;r<i.length;r++){var a=i[r],o=a.Config.gridPlacement,s=this._objectDefinitions.get(a.Config.type??``);if(o&&s)for(var c=0,l=pt(o,s.footprint,o.quarterTurns);c<l.length;c++){var u=l[c];u.col===e&&u.row===t&&n.push({name:a.Config.name,solid:u.solid,interaction:u.interaction})}}return n},e.prototype.isCellTraversable=function(e,t,n){return!!this._map?.isWalkable(e,t)&&!this.occupantsAt(e,t).some(function(e){return e.solid&&e.name!==n})},e.prototype.tryMoveGridObject=function(e,t,n){var r=this,i=this._elements.get(e),a=i.Config.gridPlacement,o=this._objectDefinitions.get(i.Config.type??``);if(!this._map||!a||!o||!Number.isSafeInteger(t)||!Number.isSafeInteger(n))throw Error(`Grid movement needs a mapped, placed object and integer cell offset: ${e}`);var s={col:a.col+t,row:a.row+n,quarterTurns:a.quarterTurns};return!pt(s,o.footprint,s.quarterTurns).some(function(t){return!r.isCellTraversable(t.col,t.row,e)})&&(i.Config.gridPlacement=s,i.Config.pos=this._map.groundAnchor(s.col,s.row),!0)},e.prototype.canInteractGrid=function(e,t){if(!this._map)throw Error(`Grid interaction needs a mapped scene.`);var n=this._elements.get(e),r=this._elements.get(t),i=n.Config.gridPlacement,a=r.Config.gridPlacement,o=this._objectDefinitions.get(n.Config.type??``),s=this._objectDefinitions.get(r.Config.type??``);if(!i||!a||!o||!s)throw Error(`Grid interaction needs placed managed objects: ${e}, ${t}`);var c=pt(i,o.footprint,i.quarterTurns),l=pt(a,s.footprint,a.quarterTurns).filter(function(e){return e.interaction});return c.some(function(e){return l.some(function(t){return Math.abs(e.col-t.col)+Math.abs(e.row-t.row)<=1})})},e.prototype.onEnter=function(e){},e.prototype.onExit=function(e){},e.prototype.onUpdate=function(e,t){var n;this._elements.update(e,t),this.pruneVisualPhysics();for(var r=function(e,n){if(!i._elements.has(e)||i._elements.get(e)!==n.element)return i._visualPhysics.delete(e),`continue`;var r=i._elements.All.filter(function(e){return e!==n.element&&e.Config.collisions?.Active});n.onFloor=n.body.step(n.element,r,t,i._visualCollision).onFloor},i=this,a=0,o=Array.from(this._visualPhysics);a<o.length;a++){var s=o[a];r(s[0],s[1])}(n=this._camera)==null||n.update(t)},e.prototype.onDraw=function(e,t){this._camera&&e.Viewport.beginCamera(this._camera);try{this.drawWorld(e,t)}finally{this._camera&&e.Viewport.endCamera()}},e.prototype.drawWorld=function(e,t){var n;if(this._map?.IsElevated){for(var r=this._map,i=[],a=function(t){for(var n=function(n){i.push({y:r.groundAnchor(n,t).y,rank:0,id:`${t.toString().padStart(8,`0`)}:${n.toString().padStart(8,`0`)}`,draw:function(){return r.drawGroundCell(n,t,e.Viewport,e.Sprites)}})},a=0;a<r.Columns;a++)n(a)},o=0;o<r.Rows;o++)a(o);for(var s=function(n){i.push({y:n.Config.gridPlacement?r.groundAnchor(n.Config.gridPlacement.col,n.Config.gridPlacement.row).y:n.Config.pos?.y??0,rank:1+(n.Config.zIndex??0),id:n.Config.name,draw:function(){return n.onDraw(e,t)}})},c=0,l=this._elements.All;c<l.length;c++)s(l[c]);i.sort(function(e,t){return e.y-t.y||e.rank-t.rank||e.id.localeCompare(t.id)});for(var u=0,d=i;u<d.length;u++)d[u].draw();r.drawForeground(e.Viewport,e.Sprites)}else(n=this._map)==null||n.draw(e.Viewport,e.Sprites),this._config.depthSort?this._elements.redrawSorted(e,t):this._elements.redraw(e,t)},e}(),gt={0:function(e){return{version:1,id:e.id??`untitled`,depthSort:!!e.depthSort,metadata:e.metadata,elements:Array.isArray(e.elements)?e.elements.map(function(e){return{name:e.name??`Unnamed Element`,type:e.type??`default`,parent:e.parent,sprite:e.sprite,pos:{x:e.pos?.x??0,y:e.pos?.y??0},size:{width:e.size?.width??10,height:e.size?.height??10,scale:e.size?.scale??1},zIndex:e.zIndex??0,state:e.state??{}}}):[]}},1:function(e){return d(d({},e),{version:2})}};(function(){function e(){}return e.populate=function(t,n,r){if(!n||![1,2].includes(n.version))throw Error(`Scene '${t.Id}': authored data must use SceneSerializer v1 or v2.`);var i=e.migrate(n);if(i.id!==t.Id||!Array.isArray(i.elements))throw Error(`Scene '${t.Id}': authored data must have matching id and elements.`);for(var a=new Set(t.Elements.All.map(function(e){return e.Config.name})),o=new Map,s=0,c=t.Elements.All;s<c.length;s++){var l=c[s];o.set(l.Config.name,l.Config.parent)}for(var u=function(e){if(!e||typeof e.name!=`string`||!e.name||typeof e.type!=`string`||!e.type)throw Error(`Scene '${t.Id}': element requires a name and prefab type.`);if(a.has(e.name))throw Error(`Scene '${t.Id}': duplicate element '${e.name}'.`);if(!r.has(e.type))throw Error(`Scene '${t.Id}': prefab '${e.type}' is not registered for '${e.name}'.`);if(e.behaviorIds!==void 0&&(!Array.isArray(e.behaviorIds)||e.behaviorIds.some(function(e){return typeof e!=`string`||!/^[a-z][a-z0-9-]*$/.test(e)})||new Set(e.behaviorIds).size!==e.behaviorIds.length))throw Error(`Scene '${t.Id}': invalid behavior IDs for '${e.name}'.`);if(e.visualPhysics!==void 0&&(!e.visualPhysics||typeof e.visualPhysics!=`object`||Array.isArray(e.visualPhysics)||Object.entries(e.visualPhysics).some(function(e){var t=e[0],n=e[1];return![`vx`,`vy`,`gravityX`,`gravityY`,`frictionX`,`frictionY`,`bounce`,`maxSpeedX`,`maxSpeedY`,`solidMask`].includes(t)||typeof n!=`number`||!Number.isFinite(n)})||[`frictionX`,`frictionY`,`maxSpeedX`,`maxSpeedY`].some(function(t){return e.visualPhysics?.[t]!==void 0&&e.visualPhysics[t]<0})||e.visualPhysics.bounce!==void 0&&(e.visualPhysics.bounce<0||e.visualPhysics.bounce>1)||e.visualPhysics.solidMask!==void 0&&(!Number.isSafeInteger(e.visualPhysics.solidMask)||e.visualPhysics.solidMask<0||e.visualPhysics.solidMask>0xffffffff)))throw Error(`Scene '${t.Id}': invalid visual physics for '${e.name}'.`);if(!e.pos||!Number.isFinite(e.pos.x)||!Number.isFinite(e.pos.y)||!e.size||!Number.isFinite(e.size.width)||!Number.isFinite(e.size.height)||!Number.isFinite(e.size.scale))throw Error(`Scene '${t.Id}': invalid transform for '${e.name}'.`);if(e.spriteScale!==void 0&&(!Number.isFinite(e.spriteScale)||e.spriteScale<=0))throw Error(`Scene '${t.Id}': invalid sprite scale for '${e.name}'.`);if(e.gridPlacement!==void 0){var n=e.gridPlacement,i=t.getObjectDefinition(e.type);if(!t.Map||!Number.isSafeInteger(n?.col)||!Number.isSafeInteger(n?.row)||![0,1,2,3].includes(n?.quarterTurns)||n.col<0||n.row<0||n.col>=t.Map.Columns||n.row>=t.Map.Rows||(e.rotation??0)!==0||!i)throw Error(`Scene '${t.Id}': invalid grid placement for '${e.name}'.`);if(pt(n,i.footprint,n.quarterTurns).some(function(e){return e.col<0||e.row<0||e.col>=t.Map.Columns||e.row>=t.Map.Rows}))throw Error(`Scene '${t.Id}': footprint for '${e.name}' extends outside the map.`)}a.add(e.name),o.set(e.name,e.parent)},f=0,p=i.elements;f<p.length;f++)u(p[f]);for(var h=0,g=Array.from(a);h<g.length;h++)for(var _=g[h],v=new Set,y=_;y;){if(!a.has(y))throw Error(`Scene '${t.Id}': missing parent '${y}' for '${_}'.`);if(v.has(y))throw Error(`Scene '${t.Id}': cyclic parent chain at '${y}'.`);v.add(y),y=o.get(y)}var b=i.elements.map(function(e){return r.create(e.type,t.Logger,{name:e.name,type:e.type,parent:e.parent,behaviorIds:e.behaviorIds?m([],e.behaviorIds,!0):void 0,visualPhysics:e.visualPhysics?d({},e.visualPhysics):void 0,sprite:e.sprite,spriteScale:e.spriteScale,pos:e.gridPlacement?t.Map.groundAnchor(e.gridPlacement.col,e.gridPlacement.row):d({},e.pos),gridPlacement:e.gridPlacement?d({},e.gridPlacement):void 0,size:d({},e.size),rotation:e.rotation,flipX:e.flipX,flipY:e.flipY,alpha:e.alpha,zIndex:e.zIndex},e.state??{})});b.forEach(function(e,n){var r=i.elements[n];if(!(e instanceof Ee)||e.Config.name!==r.name||e.Config.type!==r.type||e.Config.parent!==r.parent)throw Error(`Scene '${t.Id}': prefab '${r.type}' returned an incompatible element for '${r.name}'.`)});var x=[];try{for(var S=0,C=b;S<C.length;S++){var l=C[S];t.Elements.add(l),x.push(l.Config.name)}t.Config.depthSort=i.depthSort??t.Config.depthSort,t.Config.metadata=i.metadata??t.Config.metadata}catch(e){for(var w=0,T=x.reverse();w<T.length;w++){var E=T[w];t.Elements.remove(E)}throw e}},e.serialize=function(e){return d(d({version:2,id:e.Id,depthSort:!!e.Config.depthSort},e.Config.metadata?{metadata:e.Config.metadata}:{}),{elements:e.Elements.All.map(function(e){return d(d(d(d(d(d(d(d(d(d(d(d(d({name:e.Config.name,type:e.Config.type??`default`},e.Config.parent?{parent:e.Config.parent}:{}),e.Config.behaviorIds?.length?{behaviorIds:m([],e.Config.behaviorIds,!0)}:{}),e.Config.visualPhysics?{visualPhysics:d({},e.Config.visualPhysics)}:{}),e.Config.sprite?{sprite:e.Config.sprite}:{}),e.Config.spriteScale!==void 0&&e.Config.spriteScale!==1?{spriteScale:e.Config.spriteScale}:{}),{pos:{x:e.Config.pos?.x??0,y:e.Config.pos?.y??0},size:{width:e.Config.size?.width??10,height:e.Config.size?.height??10,scale:e.Config.size?.scale??1}}),e.Config.rotation!==void 0&&e.Config.rotation!==0?{rotation:e.Config.rotation}:{}),e.Config.flipX?{flipX:!0}:{}),e.Config.flipY?{flipY:!0}:{}),e.Config.alpha!==void 0&&e.Config.alpha!==1?{alpha:e.Config.alpha}:{}),{zIndex:e.Config.zIndex??0}),e.Config.gridPlacement?{gridPlacement:d({},e.Config.gridPlacement)}:{}),{state:d({},e.State)})})})},e.migrate=function(e,t){t===void 0&&(t={});for(var n=d(d({},gt),t),r=d({},e),i=typeof r.version==`number`?r.version:0;i<2;){var a=n[i];if(!a)throw Error(`No scene migration found for version ${i}.`);r=a(r),i=typeof r.version==`number`?r.version:i+1}if(i>2)throw Error(`Unsupported scene schema version ${i}.`);return r},e.deserialize=function(t,n,r,i){i===void 0&&(i={});for(var a=e.migrate(t,i),o=new ht(n,{id:a.id,depthSort:a.depthSort,metadata:a.metadata}),s=0,c=a.elements;s<c.length;s++){var l=c[s],u=d(d(d(d(d({name:l.name,type:l.type,parent:l.parent,sprite:l.sprite,spriteScale:l.spriteScale,pos:l.gridPlacement&&o.Map?o.Map.groundAnchor(l.gridPlacement.col,l.gridPlacement.row):{x:l.pos.x,y:l.pos.y},gridPlacement:l.gridPlacement?d({},l.gridPlacement):void 0,size:{width:l.size.width,height:l.size.height,scale:l.size.scale}},l.rotation===void 0?{}:{rotation:l.rotation}),l.flipX===void 0?{}:{flipX:l.flipX}),l.flipY===void 0?{}:{flipY:l.flipY}),l.alpha===void 0?{}:{alpha:l.alpha}),{zIndex:l.zIndex}),f=r.create(l.type,n,u,l.state??{});o.Elements.add(f)}return o},e})();var _t=function(){function e(e){this._layers=new Map,this._dirtyChunks=new Set,this._chunkCache=new Map,this._config={columns:e.columns,rows:e.rows,tileWidth:e.tileWidth,tileHeight:e.tileHeight,orientation:e.orientation??`orthogonal`,chunkSize:Math.max(1,e.chunkSize??16),tilePalette:d({},e.tilePalette??{}),origin:{x:e.origin?.x??0,y:e.origin?.y??0}}}return Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),e.prototype.addLayer=function(e){if(this._layers.has(e.name))throw Error(`Tile layer '${e.name}' already exists.`);var t=this._config.columns*this._config.rows;if(e.data.length!==t)throw Error(`Tile layer '${e.name}' expected ${t} cells, got ${e.data.length}.`);this._layers.set(e.name,d(d({visible:!0,alpha:1},e),{data:m([],e.data,!0)})),this.invalidateAllChunks()},e.prototype.setTile=function(e,t,n,r){var i=this._layers.get(e);if(!i)throw Error(`Tile layer '${e}' does not exist.`);if(t<0||t>=this._config.columns||n<0||n>=this._config.rows)throw RangeError(`Tile coordinate (${t}, ${n}) is out of bounds.`);i.data[n*this._config.columns+t]=r;var a=Math.floor(t/this._config.chunkSize),o=Math.floor(n/this._config.chunkSize);this._dirtyChunks.add(`${e}:${a}:${o}`)},e.prototype.getTile=function(e,t,n){var r=this._layers.get(e);if(!r)throw Error(`Tile layer '${e}' does not exist.`);return t<0||t>=this._config.columns||n<0||n>=this._config.rows?null:r.data[n*this._config.columns+t]??null},e.prototype.tileToWorld=function(e,t){if(this._config.orientation===`isometric`){var n=A(e,t,0,{tileWidth:this._config.tileWidth,tileHeight:this._config.tileHeight});return{x:n.x+this._config.origin.x,y:n.y+this._config.origin.y}}return{x:this._config.origin.x+e*this._config.tileWidth,y:this._config.origin.y+t*this._config.tileHeight}},e.prototype.worldToTile=function(e,t){if(this._config.orientation===`isometric`){var n=function(e,t,n){n===void 0&&(n={tileWidth:64,tileHeight:32});var r=n.tileWidth/2,i=n.tileHeight/2;return{x:(e/r+t/i)/2,y:(t/i-e/r)/2}}(e-this._config.origin.x,t-this._config.origin.y,{tileWidth:this._config.tileWidth,tileHeight:this._config.tileHeight});return{x:Math.floor(n.x),y:Math.floor(n.y)}}return{x:Math.floor((e-this._config.origin.x)/this._config.tileWidth),y:Math.floor((t-this._config.origin.y)/this._config.tileHeight)}},e.prototype.invalidateAllChunks=function(){this._chunkCache.clear(),this._dirtyChunks.clear()},e.prototype.draw=function(e,t,n){for(var r=e.Canvas2DContext,i=Array.from(this._layers.values()),a=0;a<i.length;a+=1){var o=i[a];if(o.visible!==!1){var s=r.globalAlpha;r.globalAlpha=o.alpha??1,!e.NativeSurface&&this._config.orientation===`orthogonal`&&typeof document<`u`?this.drawOrthogonalChunked(r,o,t,n):this.drawDirect(r,o,t,n),r.globalAlpha=s}}},e.prototype.drawTileToContext=function(e,t,n,r,i){if(t===null||t===0||t===``)return!0;var a=this._config.tilePalette[String(t)]??String(t);if(i.hasSprite(a)){var o=i.getSprite(a),s=i.getSource(o.source);if(s){var c=o.spriteCoordinates,l=c.x,u=c.y,d=c.width,f=c.height,p=o.scale??1;return e.drawImage(s,l,u,d,f,n+o.renderOffset.x,r+o.renderOffset.y,d*p,f*p),!0}return!1}var m=i.getSource(a);return m?(e.drawImage(m,n,r,this._config.tileWidth,this._config.tileHeight),!0):!1},e.prototype.drawDirect=function(e,t,n,r){for(var i=0;i<this._config.rows;i+=1)for(var a=0;a<this._config.columns;a+=1){var o=t.data[i*this._config.columns+a];if(o!==null&&o!==0&&o!==``){var s=this.tileToWorld(a,i),c=this._config.orientation===`isometric`?s.x-this._config.tileWidth/2:s.x;(!r||r.isVisible({x:c,y:s.y,width:this._config.tileWidth,height:this._config.tileHeight}))&&this.drawTileToContext(e,o,c,s.y,n)}}},e.prototype.drawOrthogonalChunked=function(e,t,n,r){for(var i=this._config.chunkSize,a=Math.ceil(this._config.columns/i),o=Math.ceil(this._config.rows/i),s=i*this._config.tileWidth,c=i*this._config.tileHeight,l=0;l<o;l+=1)for(var u=0;u<a;u+=1){var d=this._config.origin.x+u*s,f=this._config.origin.y+l*c;if(!r||r.isVisible({x:d,y:f,width:s,height:c})){var p=`${t.name}:${u}:${l}`,m=this._chunkCache.get(p);if(!m||this._dirtyChunks.has(p)){m??=document.createElement(`canvas`),m.width=s,m.height=c;var h=m.getContext(`2d`),g=!0;if(h){h.clearRect(0,0,s,c);for(var _=u*i,v=l*i,y=Math.min(this._config.columns,_+i),b=Math.min(this._config.rows,v+i),x=v;x<b;x+=1)for(var S=_;S<y;S+=1){var C=t.data[x*this._config.columns+S];this.drawTileToContext(h,C,(S-_)*this._config.tileWidth,(x-v)*this._config.tileHeight,n)||(g=!1)}}g&&(this._chunkCache.set(p,m),this._dirtyChunks.delete(p))}e.drawImage(m,d,f)}}},e.prototype.isWalkable=function(e,t,n,r){r===void 0&&(r=[1]);var i=this.getTile(e,t,n);return i===null||i===0||i===``||!r.includes(i)},e.fromTiled=function(t,n){n===void 0&&(n={});var r=Number(t.width??0),i=Number(t.height??0),a=Number(t.tilewidth??32),o=Number(t.tileheight??32);if(r<=0||i<=0||a<=0||o<=0)throw Error(`Invalid Tiled JSON: positive width, height, tilewidth, and tileheight are required.`);for(var s=new e({columns:r,rows:i,tileWidth:a,tileHeight:o,orientation:t.orientation===`isometric`?`isometric`:`orthogonal`,tilePalette:n}),c=Array.isArray(t.layers)?t.layers:[],l=0;l<c.length;l+=1){var u=c[l];u?.type===`tilelayer`&&Array.isArray(u.data)&&s.addLayer({name:String(u.name??`layer_${l}`),data:u.data.map(function(e){return typeof e==`number`?e:0}),visible:u.visible!==!1,alpha:typeof u.opacity==`number`?u.opacity:1})}return s},e.fromLDtk=function(t,n){n===void 0&&(n={});for(var r=m([],Array.isArray(t.layerInstances)?t.layerInstances:[],!0).reverse(),i=r.find(function(e){return e?.__cWid>0&&e?.__cHei>0&&e?.__gridSize>0}),a=Number(i?.__gridSize??16),o=Number(i?.__cWid??Math.max(1,Math.floor(Number(t.pxWid??a)/a))),s=Number(i?.__cHei??Math.max(1,Math.floor(Number(t.pxHei??a)/a))),c=new e({columns:o,rows:s,tileWidth:a,tileHeight:a,orientation:`orthogonal`,tilePalette:n}),l=0;l<r.length;l+=1){var u=r[l];if(u){var d=Number(u.__cWid??o),f=Number(u.__cHei??s),p=Number(u.__gridSize??a),h=Array(o*s).fill(0);if(Array.isArray(u.gridTiles)&&u.gridTiles.length>0)for(var g=0;g<u.gridTiles.length;g+=1){var _=u.gridTiles[g];if(Array.isArray(_?.px)){var v=Math.floor(_.px[0]/p),y=Math.floor(_.px[1]/p);v>=0&&v<o&&y>=0&&y<s&&(h[y*o+v]=typeof _.t==`number`?_.t+1:1)}}else if(Array.isArray(u.intGridCsv)&&u.intGridCsv.length>0)for(var b=0;b<Math.min(s,f);b+=1)for(var x=0;x<Math.min(o,d);x+=1)h[b*o+x]=Number(u.intGridCsv[b*d+x]??0);else continue;c.addLayer({name:String(u.__identifier??`layer_${l}`),data:h,visible:u.visible!==!1,alpha:typeof u.opacity==`number`?u.opacity:1})}}return c},e}();(function(){function e(e){if(this.definitions=new Map,![1,2].includes(e.schemaVersion)||!Number.isInteger(e.columns)||e.columns<=0||!Number.isInteger(e.rows)||e.rows<=0||!Number.isFinite(e.origin?.x)||!Number.isFinite(e.origin?.y))throw Error(`Invalid managed map '${e.id}'.`);e.schemaVersion===2&&at(e),this.Id=e.id,this.elevated=e.schemaVersion===2?d(d({},e),{elevationSteps:m([],e.elevationSteps,!0)}):null,this.layers=e.layers.map(function(e){return d(d({},e),{data:m([],e.data,!0)})});for(var t=Object.create(null),n=0,r=e.palette;n<r.length;n++){var i=r[n];if(this.definitions.has(i.id))throw Error(`Map '${e.id}' has duplicate tile '${i.id}'.`);this.definitions.set(i.id,d({},i)),t[i.id]=i.sprite}this.TileMap=new _t({columns:e.columns,rows:e.rows,tileWidth:e.tileWidth,tileHeight:e.tileHeight,orientation:e.orientation,origin:e.origin,tilePalette:t});for(var a=0,o=this.layers;a<o.length;a++){var s=o[a];this.TileMap.addLayer({name:s.id,data:s.data,visible:s.visible,alpha:s.alpha})}}return e.prototype.tileToWorld=function(e,t){return this.elevated?st(this.elevated,e,t):this.TileMap.tileToWorld(e,t)},e.prototype.worldToTile=function(e,t){var n=this.elevated?ut(this.elevated,e,t):null;return n?{x:n.col,y:n.row}:this.TileMap.worldToTile(e,t)},e.prototype.pickTopCell=function(e,t){return this.elevated?ut(this.elevated,e,t):null},e.prototype.pickSurface=function(e,t){return this.elevated?dt(this.elevated,e,t):null},e.prototype.groundAnchor=function(e,t){if(this.elevated)return ct(this.elevated,e,t);var n=this.TileMap.tileToWorld(e,t);return{x:n.x+(this.TileMap.Config.orientation===`orthogonal`?this.TileMap.Config.tileWidth/2:0),y:n.y+this.TileMap.Config.tileHeight/2}},Object.defineProperty(e.prototype,"IsElevated",{get:function(){return this.elevated!==null},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Columns",{get:function(){return this.TileMap.Config.columns},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Rows",{get:function(){return this.TileMap.Config.rows},enumerable:!1,configurable:!0}),e.prototype.getTile=function(e,t,n){var r=this.TileMap.getTile(e,t,n);return typeof r==`string`?r:null},e.prototype.isWalkable=function(e,t){var n=this;return!Number.isInteger(e)||!Number.isInteger(t)||e<0||t<0||e>=this.TileMap.Config.columns||t>=this.TileMap.Config.rows?!1:!this.layers.some(function(r){return r.collisionEnabled&&n.definitions.get(n.getTile(r.id,e,t)??``)?.solid===!0})},e.prototype.draw=function(e,t,n){if(!this.elevated)this.TileMap.draw(e,t,n);else{for(var r=0;r<this.Rows;r++)for(var i=0;i<this.Columns;i++)this.drawGroundCell(i,r,e,t);this.drawForeground(e,t)}},e.prototype.drawGroundCell=function(e,t,n,r){if(this.elevated){var i=st(this.elevated,e,t),a=n.Canvas2DContext,o=this.elevated,s=o.tileWidth,c=o.tileHeight,l=o.orientation,u=i.x-(l===`isometric`?s/2:0);this.drawFaces(e,t,n,r);for(var d=0,f=this.layers;d<f.length;d++){var p=f[d];if(p.visible&&p.pass!==`foreground`){var m=this.definitions.get(p.data[t*this.Columns+e]??``);if(m){var h=a.globalAlpha;a.globalAlpha*=p.alpha,this.drawSprite(m.sprite,u,i.y,s,c,a,r),a.globalAlpha=h}}}}},e.prototype.drawForeground=function(e,t){if(this.elevated)for(var n=e.Canvas2DContext,r=0,i=this.layers;r<i.length;r++){var a=i[r];if(a.visible&&a.pass===`foreground`){var o=n.globalAlpha;n.globalAlpha*=a.alpha;for(var s=0;s<this.Rows;s++)for(var c=0;c<this.Columns;c++){var l=this.definitions.get(a.data[s*this.Columns+c]??``);if(l){var u=st(this.elevated,c,s);this.drawSprite(l.sprite,u.x-(this.elevated.orientation===`isometric`?this.elevated.tileWidth/2:0),u.y,this.elevated.tileWidth,this.elevated.tileHeight,n,t)}}n.globalAlpha=o}}},e.prototype.drawFaces=function(e,t,n,r){var i=this.elevated;if(i&&i.orientation===`isometric`&&i.cliffFaceFrames)for(var a=st(i,e,t),o=i.elevationSteps[t*i.columns+e],s=n.Canvas2DContext,c=0,l=[[`west`,e-1,t],[`east`,e,t+1]];c<l.length;c++){var u=l[c],d=u[0],f=u[1],p=u[2],m=i.cliffFaceFrames[d];if(m){var h=(o-(f<0||p>=i.rows?0:i.elevationSteps[p*i.columns+f]))*i.elevationStepPixels;if(!(h<=0)){var g=d===`west`?a.x-i.tileWidth/2:a.x,_=d===`west`?a.y+i.tileHeight/2:a.y+i.tileHeight,v=d===`west`?a.y+i.tileHeight:a.y+i.tileHeight/2;s.save(),s.beginPath(),s.moveTo(g,_),s.lineTo(g+i.tileWidth/2,v),s.lineTo(g+i.tileWidth/2,v+h),s.lineTo(g,_+h),s.closePath(),s.clip(),this.drawSprite(m,g,Math.min(_,v),i.tileWidth/2,i.tileHeight/2+h,s,r),s.restore()}}}},e.prototype.drawSprite=function(e,t,n,r,i,a,o){if(o.hasSprite(e)){var s=o.getSprite(e),c=o.getSource(s.source);if(!c)return;var l=s.spriteCoordinates,u=l.x,d=l.y,f=l.width,p=l.height;a.drawImage(c,u,d,f,p,t+s.renderOffset.x,n+s.renderOffset.y,f*(s.scale??1),p*(s.scale??1))}else{var m=o.getSource(e);m&&a.drawImage(m,t,n,r,i)}},e.prototype.dispose=function(){this.TileMap.invalidateAllChunks()},e})();var vt=new WeakMap;function yt(e,t,n){var r=vt.get(e);r||(r={roots:[],original:new Map},vt.set(e,r)),n?r.roots.push(t):r.roots=r.roots.filter(function(e){return e!==t});for(var i=0,a=Array.from(e.children);i<a.length;i++){var o=a[i];r.original.has(o)||r.original.set(o,o.inert),o.inert=r.roots.length?o!==r.roots[r.roots.length-1]:r.original.get(o)}r.roots.length||vt.delete(e)}function bt(e,t,n,r){var i=r.ownerDocument,a=i.createElement(`section`);a.setAttribute(`aria-label`,t.id),t.modal&&(a.setAttribute(`role`,`dialog`),a.setAttribute(`aria-modal`,`true`));for(var o=new Map,s=i.activeElement instanceof(i.defaultView?.HTMLElement??HTMLElement)?i.activeElement:null,c=new Set(t.nodes.filter(function(e){return e.type===`scroll`}).flatMap(function(e){return e.children??[]})),l=function(r){var a=t.nodes.find(function(e){return e.id===r}),s=n.nodes.get(r),c;if(s instanceof L){var u=i.createElement(`button`);u.type=`button`,u.addEventListener(`click`,function(){var e;s.enabled&&s.visible&&((e=s.onClick)==null||e.call(s))}),c=u}else if(s instanceof he){var d=i.createElement(`input`);d.type=`checkbox`,d.addEventListener(`change`,function(){s.enabled&&s.visible&&d.checked!==s.checked&&s.onClick()}),c=d}else if(s instanceof B){var f=i.createElement(`input`);f.type=`range`,f.addEventListener(`input`,function(){s.enabled&&s.visible&&(s.Value=Number(f.value))}),c=f}else if(s instanceof ge){var p=i.createElement(`input`);p.type=`text`,p.addEventListener(`input`,function(){var e;s.enabled&&s.visible&&s.value!==p.value&&(s.value=p.value.slice(0,s.maxLength),(e=s.onChange)==null||e.call(s,s.value))}),c=p}else if(s instanceof pe)c=i.createElement(`progress`);else if(s instanceof ve){var m=i.createElement(`div`);m.setAttribute(`role`,`group`);var h=i.createElement(`p`);h.dataset.dialogText=`true`,m.append(h);var g=i.createElement(`button`);g.type=`button`,g.textContent=`Continue`,g.addEventListener(`click`,function(){s.visible&&s.enabled&&s.skipOrAdvance()}),m.append(g),s.choices.forEach(function(e,t){var n=i.createElement(`button`);n.type=`button`,n.textContent=e.label,n.addEventListener(`click`,function(){s.visible&&s.enabled&&s.selectChoice(t)}),m.append(n)}),c=m}else if(s instanceof fe)c=i.createElement(`p`);else if(c=i.createElement(`div`),s instanceof _e){c.setAttribute(`role`,`region`),c.tabIndex=0;for(var _=0,v=a.children??[];_<v.length;_++){var y=v[_];c.append(l(y))}}return o.set(r,c),c.dataset.maverickNode=r,a.focusOrder!==void 0&&(s instanceof L||s instanceof he||s instanceof B||s instanceof ge||s instanceof _e)&&(c.tabIndex=a.focusOrder+1),c.addEventListener(`focus`,function(){return e.UI.setFocus(s)}),c},u=0,d=t.nodes;u<d.length;u++){var f=d[u];c.has(f.id)||a.append(l(f.id))}r.append(a),t.modal?yt(r,a,!0):vt.has(r)&&(vt.get(r).original.set(a,a.inert),a.inert=!0);var p=function(e){if(t.modal&&e.key===`Tab`){var n=Array.from(a.querySelectorAll(`button:not([disabled]),input:not([disabled]),[tabindex]`)).filter(function(e){return e.tabIndex>=0&&!e.hidden&&!e.closest(`[hidden]`)});if(n.sort(function(e,t){return(e.tabIndex>0?e.tabIndex:2**53-1)-(t.tabIndex>0?t.tabIndex:2**53-1)}),!n.length)e.preventDefault();else{var r=n.indexOf(i.activeElement),o=r<0?e.shiftKey?n.length-1:0:(r+(e.shiftKey?-1:1)+n.length)%n.length;e.preventDefault(),n[o].focus()}}};a.addEventListener(`keydown`,p);var m=!1,h=function(){if(!m){for(var e=function(e){var t=n.nodes.get(e.id),r=o.get(e.id);r.hidden=!t.visible;var a=t.ariaLabel||(t instanceof L||t instanceof he?t.label:t instanceof fe?t.text:``)||e.text||e.id;if(r.setAttribute(`aria-label`,a),(t instanceof L||t instanceof he||t instanceof B||t instanceof ge)&&(r.disabled=!t.enabled),t instanceof L)r.textContent=t.label;else if(t instanceof fe)r.textContent=t.text;else if(t instanceof he)r.checked=t.checked;else if(t instanceof B){var s=r;s.min=String(t.min),s.max=String(t.max),s.step=t.step?String(t.step):`any`,s.value=String(t.Value)}else if(t instanceof ge){var s=r;s.maxLength=t.maxLength,s.placeholder=t.placeholder,s.value!==t.value&&(s.value=t.value)}else if(t instanceof pe){var c=r;c.max=1,c.value=t.Value}else if(t instanceof ve){var l=r.querySelector(`[data-dialog-text]`);l&&(l.textContent=[t.speaker,t.VisibleText].filter(Boolean).join(`: `));for(var u=r.querySelectorAll(`button`),d=function(){var e=u.length-1,n=i.createElement(`button`);n.type=`button`,n.addEventListener(`click`,function(){t.visible&&t.enabled&&t.selectChoice(e)}),r.append(n),u=r.querySelectorAll(`button`)};u.length<t.choices.length+1;)d();u.forEach(function(e,n){e.disabled=!t.enabled||n>0&&t.IsTyping,n===0?e.hidden=!t.IsTyping&&t.choices.length>0:(e.hidden=n>t.choices.length,t.choices[n-1]&&(e.textContent=t.choices[n-1].label))})}},r=0,s=t.nodes;r<s.length;r++)e(s[r]);if(a.contains(i.activeElement)){var c=t.nodes.find(function(e){return n.nodes.get(e.id)?.isFocused}),l=c&&o.get(c.id);l&&l!==i.activeElement&&l.tabIndex>=0&&!l.hidden&&l.focus()}}},g=function(){m||(m=!0,a.removeEventListener(`keydown`,p),a.remove(),t.modal&&yt(r,a,!1),t.modal&&s?.isConnected&&!s.closest(`[inert]`)&&s.focus())};try{h()}catch(e){throw g(),e}return{sync:h,dispose:g}}var xt=/^[a-z][a-z0-9-]*$/,St=/^[a-z][a-z0-9.-]*$/,Ct=new Set([`panel`,`label`,`button`,`progress`,`slider`,`checkbox`,`text-input`,`scroll`,`dialog`]),wt=new Set([`button`,`slider`,`checkbox`,`text-input`,`scroll`,`dialog`]);function Tt(e){var t=e;if(!t||t.schemaVersion!==1||!xt.test(t.id)||!Array.isArray(t.nodes)||!t.nodes.length)throw Error(`Managed UI layout requires schema v1, a lowercase ID and at least one node.`);if(t.referenceSize!==void 0&&(!t.referenceSize||![t.referenceSize.width,t.referenceSize.height].every(Number.isFinite)||t.referenceSize.width<=0||t.referenceSize.height<=0))throw Error(`ui:${t.id}: invalid referenceSize`);if(t.modal!==void 0&&typeof t.modal!=`boolean`)throw Error(`ui:${t.id}: invalid modal flag`);for(var n=new Set,r=0,i=t.nodes;r<i.length;r++){var a=i[r],o=`ui:${t.id}:${String(a?.id)}`;if(!a||!xt.test(a.id)||n.has(a.id)||!Ct.has(a.type))throw Error(`${o}: invalid or duplicate widget ID/type`);n.add(a.id);var s=a.bounds;if(!s||![s.x,s.y,s.width,s.height].every(Number.isFinite)||s.width<=0||s.height<=0)throw Error(`${o}: invalid bounds`);if(a.anchors!==void 0){var c=a.anchors;if(!t.referenceSize||!c||typeof c!=`object`||Array.isArray(c)||Object.keys(c).some(function(e){return![`horizontal`,`vertical`].includes(e)})||c.horizontal!==void 0&&![`left`,`center`,`right`,`stretch`].includes(c.horizontal)||c.vertical!==void 0&&![`top`,`center`,`bottom`,`stretch`].includes(c.vertical))throw Error(`${o}: invalid anchors or missing referenceSize`)}if(a.zIndex!==void 0&&!Number.isFinite(a.zIndex))throw Error(`${o}: invalid zIndex`);if(a.focusOrder!==void 0&&(!wt.has(a.type)||!Number.isSafeInteger(a.focusOrder)||a.focusOrder<0))throw Error(`${o}: focusOrder requires an interactive widget and a nonnegative integer`);if(a.visible!==void 0&&typeof a.visible!=`boolean`)throw Error(`${o}: invalid visible flag`);if(a.enabled!==void 0&&typeof a.enabled!=`boolean`)throw Error(`${o}: invalid enabled flag`);if(a.ariaLabel!==void 0&&typeof a.ariaLabel!=`string`)throw Error(`${o}: invalid accessibility label`);if(a.text!==void 0&&typeof a.text!=`string`)throw Error(`${o}: invalid text`);if(a.variableBinding!==void 0&&(a.type!==`label`||typeof a.variableBinding!=`string`||!/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(a.variableBinding)||a.text===void 0))throw Error(`${o}: variableBinding needs a label text prefix and behavior.variable ID`);if(a.textKey!==void 0&&(typeof a.textKey!=`string`||!St.test(a.textKey)))throw Error(`${o}: invalid localization key`);if(a.text!==void 0&&a.textKey!==void 0)throw Error(`${o}: use text or textKey, not both`);if(a.fontId!==void 0&&(typeof a.fontId!=`string`||!xt.test(a.fontId)||![`label`,`button`,`dialog`].includes(a.type)))throw Error(`${o}: invalid font ID`);if(a.color!==void 0&&(typeof a.color!=`string`||!/^#[0-9a-fA-F]{6}$/.test(a.color)||![`panel`,`progress`].includes(a.type)))throw Error(`${o}: invalid color`);if([`button`,`slider`,`checkbox`,`text-input`].includes(a.type)&&(typeof a.command!=`string`||!xt.test(a.command)))throw Error(`${o}: interactive widget requires a command ID`);if(![`button`,`slider`,`checkbox`,`text-input`,`dialog`].includes(a.type)&&a.command!==void 0)throw Error(`${o}: command is not supported on ${a.type}`);if(a.type===`dialog`&&a.command!==void 0&&(typeof a.command!=`string`||!xt.test(a.command)))throw Error(`${o}: invalid dialog advance command`);if([`label`,`button`,`dialog`].includes(a.type)&&a.text===void 0&&a.textKey===void 0)throw Error(`${o}: text or textKey is required`);if(a.type===`slider`&&(a.min!==void 0&&!Number.isFinite(a.min)||a.max!==void 0&&!Number.isFinite(a.max)||a.step!==void 0&&(!Number.isFinite(a.step)||a.step<0)||a.value!==void 0&&(typeof a.value!=`number`||!Number.isFinite(a.value))||(a.min??0)>=(a.max??1)))throw Error(`${o}: invalid slider range`);if(a.type===`progress`&&a.value!==void 0&&(typeof a.value!=`number`||!Number.isFinite(a.value)||a.value<0||a.value>1))throw Error(`${o}: progress value must be 0..1`);if(a.type===`checkbox`&&a.checked!==void 0&&typeof a.checked!=`boolean`)throw Error(`${o}: invalid checked flag`);if(a.type===`text-input`&&(a.value!==void 0&&typeof a.value!=`string`||a.placeholder!==void 0&&typeof a.placeholder!=`string`||a.maxLength!==void 0&&(!Number.isInteger(a.maxLength)||a.maxLength<1||a.maxLength>1024)))throw Error(`${o}: invalid text input`);if(a.type===`scroll`&&(!Array.isArray(a.children)||a.children.length===0||a.children.some(function(e){return typeof e!=`string`||!xt.test(e)})||!Number.isFinite(a.contentHeight)||a.contentHeight<s.height))throw Error(`${o}: scroll needs child IDs and contentHeight at least its height`);if(a.type!==`scroll`&&(a.children!==void 0||a.contentHeight!==void 0))throw Error(`${o}: scroll fields require a scroll widget`);if(a.type===`dialog`&&(a.speaker!==void 0&&typeof a.speaker!=`string`||a.charsPerSecond!==void 0&&(!Number.isFinite(a.charsPerSecond)||a.charsPerSecond<=0)||!Array.isArray(a.choices)||a.choices.length>6||a.choices.some(function(e){return!e||typeof e.label!=`string`||!e.label.trim()||typeof e.command!=`string`||!xt.test(e.command)})||!a.choices.length&&!a.command))throw Error(`${o}: dialog needs valid choices or an advance command`);if(a.type!==`dialog`&&(a.speaker!==void 0||a.charsPerSecond!==void 0||a.choices!==void 0))throw Error(`${o}: dialog fields require a dialog widget`);if(a.nineSlice!==void 0&&(a.type!==`panel`||!a.nineSlice||typeof a.nineSlice.frame!=`string`||!/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(a.nineSlice.frame)||!Number.isSafeInteger(a.nineSlice.border)||a.nineSlice.border<1))throw Error(`${o}: invalid nine-slice frame or border`)}for(var l=new Set,u=0,d=t.nodes;u<d.length;u++){var a=d[u];if(a.type===`scroll`)for(var f=function(e){var n=t.nodes.find(function(t){return t.id===e});if(!n||n.type===`scroll`||e===a.id||l.has(e))throw Error(`ui:${t.id}:${a.id}: invalid or multiply owned scroll child ${e}`);l.add(e)},p=0,m=a.children;p<m.length;p++)f(m[p])}return t}function Et(e,t){if(!t||![t.width,t.height].every(Number.isFinite)||t.width<=0||t.height<=0)throw Error(`ui:${e.id}: invalid target viewport`);for(var n=new Map,r=0,i=e.nodes;r<i.length;r++){var a=i[r],o=d({},a.bounds);if(a.anchors){var s=t.width-e.referenceSize.width,c=t.height-e.referenceSize.height,l=a.anchors.horizontal??`left`,u=a.anchors.vertical??`top`;if(l===`center`&&(o.x+=s/2),l===`right`&&(o.x+=s),l===`stretch`&&(o.width+=s),u===`center`&&(o.y+=c/2),u===`bottom`&&(o.y+=c),u===`stretch`&&(o.height+=c),![o.x,o.y,o.width,o.height].every(Number.isFinite)||o.width<=0||o.height<=0)throw Error(`ui:${e.id}:${a.id}: anchors resolve to invalid or nonpositive bounds`)}n.set(a.id,o)}return n}function en(e,t,n){var r=Tt(t),i=Et(r,{width:e.Viewport.Config.width??360,height:e.Viewport.Config.height??270});if(!n||!n.commands||typeof n.commands!=`object`)throw Error(`ui:${r.id}: command bindings are required`);for(var a=new Map,o=0,s=r.nodes;o<s.length;o++){var c=s[o],l=`ui:${r.id}:${c.id}`,f=`${r.id}/${c.id}`;if(e.UI.has(f))throw Error(`${l}: widget ID already registered`);if(c.command&&typeof n.commands[c.command]!=`function`)throw Error(`${l}: missing command ${c.command}`);for(var p=0,m=c.choices??[];p<m.length;p++){var h=m[p];if(typeof n.commands[h.command]!=`function`)throw Error(`${l}: missing choice command ${h.command}`)}if(c.textKey&&typeof n.resolveText!=`function`)throw Error(`${l}: missing text resolver for ${c.textKey}`);if(c.fontId&&!e.Fonts.has(c.fontId))throw Error(`${l}: unknown font ${c.fontId}`);if(c.nineSlice){if(!e.Sprites.hasSprite(c.nineSlice.frame))throw Error(`${l}: unknown nine-slice frame ${c.nineSlice.frame}`);var g=e.Sprites.getSprite(c.nineSlice.frame).spriteCoordinates;if(c.nineSlice.border*2>=Math.min(g.width,g.height))throw Error(`${l}: nine-slice border exceeds frame center`)}}for(var _=function(e){return e.textKey?n.resolveText(e.textKey):e.text??``},v=function(t){var o={id:`${r.id}/${t.id}`,bounds:i.get(t.id),zIndex:t.zIndex,focusOrder:t.focusOrder,visible:t.visible,enabled:t.enabled,ariaLabel:t.ariaLabel},s=function(e){return n.commands[t.command](e,t.id)},c=t.fontId?e.Fonts.get(t.fontId):void 0,l=void 0;switch(t.type){case`panel`:if(!t.nineSlice)l=new I(d(d({},o),{consumePointer:!1,backgroundColor:t.color}));else{var f=t.nineSlice;l=new(function(t){u(n,t);function n(){return t!==null&&t.apply(this,arguments)||this}return n.prototype.draw=function(n){if(this.visible){var r=e.Sprites.getSprite(f.frame),i=e.Sprites.getSource(r.source);i?z(n.Canvas2DContext,{image:i,border:f.border,source:r.spriteCoordinates},this.bounds):t.prototype.draw.call(this,n)}},n}(I))(d(d({},o),{consumePointer:!1,backgroundColor:t.color}))}break;case`label`:l=new fe(d(d({},o),{text:_(t),font:c}));break;case`button`:l=new L(d(d({},o),{label:_(t),font:c,onClick:function(){return s(void 0)}}));break;case`progress`:l=new pe(d(d({},o),{value:t.value,fillColor:t.color}));break;case`slider`:l=new B(d(d({},o),{min:t.min,max:t.max,step:t.step,value:t.value,onChange:s}));break;case`checkbox`:l=new he(d(d({},o),{label:_(t),checked:t.checked,onChange:s}));break;case`text-input`:l=new ge(d(d({},o),{value:t.value,placeholder:t.placeholder,maxLength:t.maxLength,onChange:s}));break;case`scroll`:l=new _e(d(d({},o),{consumePointer:!0,contentHeight:t.contentHeight}));break;case`dialog`:var p=new ve(d(d({},o),{charsPerSecond:t.charsPerSecond,font:c,onAdvance:t.command?function(){return s(void 0)}:void 0}));p.show(_(t),t.speaker??``,t.choices.map(function(e){return{label:e.label,onSelect:function(){return n.commands[e.command](void 0,t.id)}}})),l=p}a.set(t.id,l)},y=0,b=r.nodes;y<b.length;y++){var c=b[y];v(c)}for(var x=new Set(r.nodes.filter(function(e){return e.type===`scroll`}).flatMap(function(e){return e.children??[]})),S=function(e){if(e.type===`scroll`){for(var t=a.get(e.id),n=e.children.map(function(e){return a.get(e)}),r=0,i=n;r<i.length;r++){var o=i[r];t.addChild(o)}var s=null,c=0,l=!1,u=-1,d=n.filter(function(e){return e.consumePointer&&e.enabled&&e.visible}),f=function(e,r){return n.slice().reverse().find(function(n){return n.visible&&n.enabled&&n.containsPoint(e,r+t.ScrollY)})??null};t.onPointerDown=function(e,n){var r;c=n,l=!1,s=f(e,n),(r=s?.onPointerDown)==null||r.call(s,e,n+t.ScrollY)},t.onPointerMove=function(e,n){var r,i;t.isPressed?(Math.abs(n-c)>2&&(l=!0),l&&t.scrollBy(c-n),c=n):(i=(r=f(e,n))?.onPointerMove)==null||i.call(r,e,n+t.ScrollY)},t.onPointerUp=function(e,n){var r,i,a=f(e,n);!l&&a&&a===s&&((r=a.onPointerUp)==null||r.call(a,e,n+t.ScrollY),(i=a.onClick)==null||i.call(a)),s=null,l=!1},t.onKeyDown=function(e){var n;if(e===`PageDown`||e===`PageUp`)return t.scrollBy((e===`PageDown`?1:-1)*t.bounds.height*.8),!0;if((e===`ArrowDown`||e===`ArrowUp`)&&d.length){u=(u+(e===`ArrowDown`?1:-1)+d.length)%d.length;var r=d[u];return r.bounds.y<t.bounds.y+t.ScrollY&&t.scrollTo(r.bounds.y-t.bounds.y),r.bounds.y+r.bounds.height>t.bounds.y+t.ScrollY+t.bounds.height&&t.scrollTo(r.bounds.y+r.bounds.height-t.bounds.y-t.bounds.height),!0}if((e===`Enter`||e===` `)&&u>=0){var r=d[u];return r.onKeyDown?.call(r,e)||(n=r.onClick)==null||n.call(r),!0}return!1}}},C=0,w=r.nodes;C<w.length;C++){var c=w[C];S(c)}var T=[];try{for(var E=0,D=Array.from(a);E<D.length;E++){var O=D[E],f=O[0],k=O[1];x.has(f)||(e.UI.add(k),T.push(k.id))}}catch(t){for(var A=0,j=T.reverse();A<j.length;A++){var f=j[A];e.UI.remove(f)}throw t}var M=r.modal?e.UI.pushModal(T.map(function(t){return e.UI.get(t)})):void 0,N;try{n.accessibilityHost&&(N=bt(e,r,{nodes:a},n.accessibilityHost))}catch(t){M?.();for(var ee=0,te=T.reverse();ee<te.length;ee++){var f=te[ee];e.UI.remove(f)}throw t}var ne=!1,P=function(e){var t=Et(r,e);return function(){for(var e=0,n=Array.from(a);e<n.length;e++){var r=n[e],i=r[0],o=r[1];o.bounds=t.get(i)}for(var s=0,c=Array.from(a.values());s<c.length;s++){var o=c[s];o instanceof _e&&o.scrollTo(o.ScrollY)}N?.sync()}},re=e.Viewport.onResize(P);return{nodes:a,reflow:function(e){if(ne)throw Error(`ui:${r.id}: cannot reflow a disposed layout`);P(e)()},update:function(e){for(var t=0,n=Array.from(a.values());t<n.length;t++){var r=n[t];r instanceof ve&&r.update(e)}N?.sync()},dispose:function(){if(!ne){ne=!0,re(),N?.dispose(),M?.();for(var t=0,n=Array.from(a);t<n.length;t++){var r=n[t],i=r[0],o=r[1];!x.has(i)&&e.UI.has(o.id)&&e.UI.get(o.id)===o&&e.UI.remove(o.id)}}}}}var tn=/^[a-z][a-z0-9-]*$/,nn=128,rn=512;function V(e){throw Error(`Visual behavior: ${e}`)}function an(e){return typeof e==`string`?`string`:typeof e==`boolean`?`boolean`:typeof e==`number`&&Number.isFinite(e)?`number`:null}function H(e,t){typeof e==`string`&&tn.test(e)||V(`${t} must be a stable lowercase ID`)}function on(e,t,n){an(t)!==e.type&&V(`${n} must be ${e.type}`)}function sn(e,t){t===void 0&&(t={}),e&&e.schemaVersion===1||V(`unsupported program schema`),H(e.id,`Program ID`),Array.isArray(e.variables)&&Array.isArray(e.rules)||V(`${e.id}: variables and rules must be arrays`);var n=new Map;if(e.requiredExtensions!==void 0){Array.isArray(e.requiredExtensions)||V(`${e.id}: requiredExtensions must be an array`);for(var r=0,i=e.requiredExtensions;r<i.length;r++){var a=i[r];H(a?.id,`${e.id} extension ID`),(n.has(a.id)||!a.parameters||typeof a.parameters!=`object`||Array.isArray(a.parameters))&&V(`${e.id}: invalid extension declaration ${String(a?.id)}`);for(var o=0,s=Object.entries(a.parameters);o<s.length;o++){var c=s[o],l=c[0],u=c[1];H(l,`${e.id}/${a.id} parameter ID`),[`string`,`number`,`boolean`].includes(u)||V(`${e.id}/${a.id}: invalid parameter type ${l}`)}n.set(a.id,a.parameters);var d=t[a.id];d&&typeof d.run==`function`&&JSON.stringify(Object.entries(d.parameters??{}).sort())===JSON.stringify(Object.entries(a.parameters).sort())||V(`${e.id}: missing or incompatible extension ${a.id}`)}}for(var f=new Map,p=0,m=e.variables;p<m.length;p++){var h=m[p];H(h?.id,`${e.id} variable ID`),f.has(h.id)&&V(`${e.id}: duplicate variable ${h.id}`),[`string`,`number`,`boolean`].includes(h.type)&&[`scene`,`save`].includes(h.scope)||V(`${e.id}: invalid variable ${h.id}`),on(h,h.initial,`${e.id} variable ${h.id} initial value`),f.set(h.id,h)}var g=new Set;if(e.timelines!==void 0){Array.isArray(e.timelines)||V(`${e.id}: timelines must be an array`);for(var _=0,v=e.timelines;_<v.length;_++){var y=v[_];H(y?.id,`${e.id} timeline ID`),(g.has(y.id)||!Number.isFinite(y.duration)||y.duration<=0||y.duration>3600||typeof y.loop!=`boolean`||!Array.isArray(y.tracks)||!Array.isArray(y.cues)||!y.tracks.length&&!y.cues.length||y.tracks.length>64||y.cues.length>128)&&V(`${e.id}: invalid timeline ${y.id}`),g.add(y.id);for(var b=new Set,x=0,S=y.tracks;x<S.length;x++){var C=S[x];H(C?.object,`${e.id}/${y.id} track object`);var w=`${C.object}/${C.property}`;(![`x`,`y`,`alpha`,`rotation`,`scale`].includes(C.property)||b.has(w)||!Array.isArray(C.keyframes)||!C.keyframes.length||C.keyframes.length>128)&&V(`${e.id}/${y.id}: invalid or duplicate track ${w}`),b.add(w);for(var T=-1,E=0,D=C.keyframes;E<D.length;E++){var O=D[E];(!Number.isFinite(O?.time)||!Number.isFinite(O?.value)||O.time<0||O.time>y.duration||O.time<=T||T<0&&O.time!==0||C.property===`alpha`&&(O.value<0||O.value>1)||C.property===`scale`&&O.value<=0)&&V(`${e.id}/${y.id}: invalid keyframe for ${w}`),T=O.time}}for(var k=0,A=y.cues;k<A.length;k++){var j=A[k];(!Number.isFinite(j?.time)||j.time<0||j.time>y.duration)&&V(`${e.id}/${y.id}: invalid cue time`),H(j.signal,`${e.id}/${y.id} cue signal`)}}}for(var M=new Set,N=new Map,ee=new Set,te=0,ne=e.rules;te<ne.length;te++){var P=ne[te];P?.event?.kind===`timer`&&(H(P.event.id,`${e.id}/${P.id} timer ID`),(ee.has(P.event.id)||!Number.isFinite(P.event.seconds)||P.event.seconds<=0||typeof P.event.repeat!=`boolean`||P.event.autostart!==void 0&&typeof P.event.autostart!=`boolean`)&&V(`${e.id}/${P.id}: invalid or duplicate timer`),ee.add(P.event.id))}for(var re=0,ie=e.rules;re<ie.length;re++){var P=ie[re];H(P?.id,`${e.id} rule ID`),M.has(P.id)&&V(`${e.id}: duplicate rule ${P.id}`),M.add(P.id),P.event&&[`enter`,`exit`,`tick`,`signal`,`input`,`contact`,`timer`].includes(P.event.kind)||V(`${e.id}/${P.id}: invalid event`),P.event.kind===`signal`&&H(P.event.id,`${e.id}/${P.id} signal ID`),P.event.kind===`input`&&(H(P.event.action,`${e.id}/${P.id} input action`),[`pressed`,`just-pressed`,`just-released`].includes(P.event.phase)||V(`${e.id}/${P.id}: invalid input phase`)),P.event.kind===`contact`&&(H(P.event.left,`${e.id}/${P.id} contact left object`),H(P.event.right,`${e.id}/${P.id} contact right object`),P.event.left!==P.event.right&&[`body`,`hurt`,`hit`,`trigger`,`interaction`].includes(P.event.leftRole)&&[`body`,`hurt`,`hit`,`trigger`,`interaction`].includes(P.event.rightRole)&&[`enter`,`stay`,`exit`].includes(P.event.phase)||V(`${e.id}/${P.id}: invalid contact event`)),Array.isArray(P.conditions)&&Array.isArray(P.actions)||V(`${e.id}/${P.id}: conditions and actions must be arrays`);for(var ae=0,oe=P.conditions;ae<oe.length;ae++){var se=oe[ae],h=f.get(se?.variable);h||V(`${e.id}/${P.id}: unknown condition variable ${String(se?.variable)}`),[`eq`,`ne`,`lt`,`lte`,`gt`,`gte`].includes(se.operator)||V(`${e.id}/${P.id}: invalid condition operator`),on(h,se.value,`${e.id}/${P.id} condition value`),![`eq`,`ne`].includes(se.operator)&&h.type!==`number`&&V(`${e.id}/${P.id}: ordered comparison requires a number`)}for(var ce=0,le=P.actions;ce<le.length;ce++){var F=le[ce];if(P.event.kind===`exit`&&F?.kind===`switch-scene`&&V(`${e.id}/${P.id}: exit cannot switch scenes`),F?.kind===`set`||F?.kind===`add`){var h=f.get(F.variable);h||V(`${e.id}/${P.id}: unknown action variable ${String(F.variable)}`),F.kind===`set`?on(h,F.value,`${e.id}/${P.id} set value`):h.type===`number`&&Number.isFinite(F.value)||V(`${e.id}/${P.id}: add requires a finite numeric variable and value`)}else if(F?.kind===`emit`){if(H(F.signal,`${e.id}/${P.id} emitted signal`),P.event.kind===`signal`){var ue=N.get(P.event.id)??new Set;ue.add(F.signal),N.set(P.event.id,ue)}}else if(F?.kind===`move-object`)H(F.object,`${e.id}/${P.id} object name`),Number.isFinite(F.vx)&&Number.isFinite(F.vy)||V(`${e.id}/${P.id}: move-object needs finite speeds`);else if(F?.kind===`move-grid-object`)H(F.object,`${e.id}/${P.id} grid object`),Number.isSafeInteger(F.dc)&&Number.isSafeInteger(F.dr)&&Math.abs(F.dc)+Math.abs(F.dr)===1||V(`${e.id}/${P.id}: move-grid-object needs one cardinal cell`);else if(F?.kind===`interact-grid`){if(H(F.actor,`${e.id}/${P.id} grid actor`),H(F.target,`${e.id}/${P.id} grid target`),H(F.signal,`${e.id}/${P.id} interaction signal`),P.event.kind===`signal`){var ue=N.get(P.event.id)??new Set;ue.add(F.signal),N.set(P.event.id,ue)}}else if(F?.kind===`switch-scene`)H(F.scene,`${e.id}/${P.id} scene ID`);else if(F?.kind===`play-sound`)H(F.sound,`${e.id}/${P.id} sound ID`);else if(F?.kind===`set-sprite`)H(F.object,`${e.id}/${P.id} sprite object`),typeof F.frame==`string`&&/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(F.frame)||V(`${e.id}/${P.id}: invalid managed frame ID`);else if(F?.kind===`play-animation`)H(F.object,`${e.id}/${P.id} animation object`),H(F.clip,`${e.id}/${P.id} animation clip`),F.restart!==void 0&&typeof F.restart!=`boolean`&&V(`${e.id}/${P.id}: restart must be boolean`);else if(F?.kind===`set-velocity`)H(F.object,`${e.id}/${P.id} velocity object`),[`x`,`y`].includes(F.axis)&&Number.isFinite(F.value)||V(`${e.id}/${P.id}: invalid set-velocity action`);else if(F?.kind===`jump-object`)H(F.object,`${e.id}/${P.id} jump object`),(!Number.isFinite(F.speed)||F.speed<=0)&&V(`${e.id}/${P.id}: jump speed must be positive`);else if(F?.kind===`start-timer`)H(F.timer,`${e.id}/${P.id} timer`),(!ee.has(F.timer)||F.restart!==void 0&&typeof F.restart!=`boolean`)&&V(`${e.id}/${P.id}: unknown or invalid timer ${F.timer}`);else if(F?.kind===`stop-timer`)H(F.timer,`${e.id}/${P.id} timer`),ee.has(F.timer)||V(`${e.id}/${P.id}: unknown timer ${F.timer}`);else if(F?.kind===`save-state`||F?.kind===`load-state`)H(F.slot,`${e.id}/${P.id} save slot`);else if(F?.kind===`play-timeline`||F?.kind===`stop-timeline`)H(F.timeline,`${e.id}/${P.id} timeline ID`),(!g.has(F.timeline)||F.kind===`play-timeline`&&F.restart!==void 0&&typeof F.restart!=`boolean`)&&V(`${e.id}/${P.id}: unknown or invalid timeline ${F.timeline}`);else if(F?.kind===`extension`){H(F.id,`${e.id}/${P.id} extension ID`),e.requiredExtensions!==void 0&&!n.has(F.id)&&V(`${e.id}/${P.id}: undeclared extension ${F.id}`);var de=t[F.id];de&&typeof de.run==`function`&&de.parameters&&typeof de.parameters==`object`||V(`${e.id}/${P.id}: missing extension ${F.id}`);var I=Object.keys(de.parameters).sort(),fe=F.args&&typeof F.args==`object`?Object.keys(F.args).sort():[];I.join(`|`)!==fe.join(`|`)&&V(`${e.id}/${P.id}: extension ${F.id} arguments do not match its contract`);for(var L=0,pe=I;L<pe.length;L++){var w=pe[L];an(F.args[w])!==de.parameters[w]&&V(`${e.id}/${P.id}: extension ${F.id}.${w} has the wrong type`)}}else V(`${e.id}/${P.id}: unknown action kind`)}}for(var R=new Set,me=new Set,z=function(t){if(me.has(t)&&V(`${e.id}: signal cycle involving ${t}`),!R.has(t)){me.add(t);for(var n=0,r=Array.from(N.get(t)??[]);n<r.length;n++)z(r[n]);me.delete(t),R.add(t)}},B=0,he=Array.from(N.keys());B<he.length;B++)z(he[B])}(function(){function e(e,t,n){t===void 0&&(t={}),n===void 0&&(n={}),this.values=new Map,this.queue=[],this.contactState=new Map,this.timerState=new Map,this.timelineState=new Map,this.active=!1,this.disposed=!1,sn(e,t),e.rules.some(function(e){return e.event.kind===`input`})&&!n.input&&V(`${e.id}: input rules need an input host`);for(var r=0,i=e.rules;r<i.length;r++){var a=i[r];a.event.kind===`input`&&n.input?.hasAction&&!n.input.hasAction(a.event.action)&&V(`${e.id}/${a.id}: input action ${a.event.action} is not bound`)}for(var o=0,s=e.rules;o<s.length;o++)for(var a=s[o],c=0,l=a.actions;c<l.length;c++){var u=l[c];u.kind===`move-object`&&!n.moveObject&&V(`${e.id}: move-object needs a scene host`),u.kind===`move-grid-object`&&!n.moveGridObject&&V(`${e.id}: move-grid-object needs a map host`),u.kind===`interact-grid`&&!n.interactGrid&&V(`${e.id}: interact-grid needs a map host`),u.kind===`switch-scene`&&!n.switchScene&&V(`${e.id}: switch-scene needs a scene host`),u.kind===`play-sound`&&!n.playSound&&V(`${e.id}: play-sound needs an audio host`),u.kind===`set-sprite`&&!n.setSprite&&V(`${e.id}: set-sprite needs a scene host`),u.kind===`play-animation`&&!n.playAnimation&&V(`${e.id}: play-animation needs an animation host`),u.kind===`set-velocity`&&!n.setVelocity&&V(`${e.id}: set-velocity needs a kinematic host`),u.kind===`jump-object`&&!n.jumpObject&&V(`${e.id}: jump-object needs a kinematic host`),u.kind===`save-state`&&!n.saveState&&V(`${e.id}: save-state needs a persistence host`),u.kind===`load-state`&&!n.loadState&&V(`${e.id}: load-state needs a persistence host`)}e.rules.some(function(e){return e.event.kind===`contact`})&&!n.contact&&V(`${e.id}: contact rules need a frame-region host`),e.timelines?.length&&!n.setTimelineProperty&&V(`${e.id}: timelines need an object property host`),this.program=structuredClone(e),this.extensions=d({},t),this.host=n,this.definitions=new Map(this.program.variables.map(function(e){return[e.id,e]}));for(var f=0,p=this.program.variables;f<p.length;f++){var m=p[f];this.values.set(m.id,m.initial)}}return Object.defineProperty(e.prototype,"Id",{get:function(){return this.program.id},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsActive",{get:function(){return this.active},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsDisposed",{get:function(){return this.disposed},enumerable:!1,configurable:!0}),e.prototype.enter=function(){if(this.disposed&&V(`${this.Id}: cannot enter a disposed runner`),!this.active){for(var e=0,t=this.program.variables;e<t.length;e++){var n=t[e];n.scope===`scene`&&this.values.set(n.id,n.initial)}this.queue.length=0,this.contactState.clear(),this.timerState.clear(),this.timelineState.clear();for(var r=0,i=this.program.rules;r<i.length;r++){var a=i[r];a.event.kind===`timer`&&this.timerState.set(a.event.id,{remaining:a.event.seconds,active:a.event.autostart!==!1})}this.active=!0,this.queue.push({event:{kind:`enter`},deltaSeconds:0})}},e.prototype.leave=function(){var e=this,t;if(this.active)try{for(var n={kind:`exit`},r=0,i=this.program.rules;r<i.length;r++){var a=i[r];if(a.event.kind===`exit`&&a.conditions.every(function(t){return e.check(t)})){(t=this.onTrace)==null||t.call(this,a.id,n);for(var o=0,s=a.actions;o<s.length;o++){var c=s[o];this.run(c,0)}}}}finally{this.clearActive()}else this.clearActive()},e.prototype.clearActive=function(){this.active=!1,this.queue.length=0,this.contactState.clear(),this.timerState.clear();for(var e=0,t=Array.from(this.timelineState.values());e<t.length;e++)t[e].stop();this.timelineState.clear()},e.prototype.dispose=function(){this.leave(),this.disposed=!0,this.onTrace=void 0},e.prototype.get=function(e){return this.definitions.has(e)||V(`${this.Id}: unknown variable ${e}`),this.values.get(e)},e.prototype.set=function(e,t){var n=this.definitions.get(e);n||V(`${this.Id}: unknown variable ${e}`),on(n,t,`${this.Id} variable ${e}`),this.values.set(e,t)},e.prototype.emit=function(e){H(e,`${this.Id} signal ID`),this.active&&(this.queue.length>=nn&&(this.clearActive(),V(`${this.Id}: signal queue budget exceeded`)),this.queue.push({event:{kind:`signal`,id:e},deltaSeconds:0}))},e.prototype.captureContacts=function(){if(this.active&&!this.disposed){for(var e=new Map,t=0,n=this.program.rules;t<n.length;t++){var r=n[t];if(r.event.kind===`contact`){var i=r.event,a=[i.left,i.right,i.leftRole,i.rightRole].join(`|`);e.has(a)||e.set(a,{event:i,touching:this.host.contact(i.left,i.right,i.leftRole,i.rightRole)})}}for(var o=function(e,t){var n=s.contactState.get(e)??!1,r=t.touching?n?`stay`:`enter`:n?`exit`:null;if(s.contactState.set(e,t.touching),!r)return`continue`;var i=d(d({},t.event),{phase:r});if(!s.program.rules.some(function(e){return e.event.kind===`contact`&&e.event.left===i.left&&e.event.right===i.right&&e.event.leftRole===i.leftRole&&e.event.rightRole===i.rightRole&&e.event.phase===r}))return`continue`;s.queue.length>=nn&&(s.clearActive(),V(`${s.Id}: contact queue budget exceeded`)),s.queue.push({event:i,deltaSeconds:0})},s=this,c=0,l=Array.from(e.entries());c<l.length;c++){var u=l[c],a=u[0];o(a,u[1])}}},e.prototype.tick=function(e){var t=this,n;if(this.active&&!this.disposed){(!Number.isFinite(e)||e<0)&&V(`${this.Id}: invalid fixed delta`);for(var r=this.queue.splice(0),i=function(t){if(t.event.kind===`input`){var n=t.event,i=n.action,o=n.phase,s=a.host.input;(o===`pressed`?s.isActionPressed(i):o===`just-pressed`?s.isActionJustPressed(i):s.isActionJustReleased(i))&&!r.some(function(e){return e.event.kind===`input`&&e.event.action===i&&e.event.phase===o})&&r.push({event:t.event,deltaSeconds:e})}},a=this,o=0,s=this.program.rules;o<s.length;o++){var c=s[o];i(c)}for(var l=0,u=this.program.rules;l<u.length;l++){var c=u[l];if(c.event.kind===`timer`){var d=this.timerState.get(c.event.id);if(!d.active||(d.remaining-=e,d.remaining>0))continue;r.push({event:c.event,deltaSeconds:e}),c.event.repeat?d.remaining=c.event.seconds- -d.remaining%c.event.seconds:d.active=!1}}r.push({event:{kind:`tick`},deltaSeconds:e});var f=0,p=0;try{for(var m=0,h=Array.from(this.timelineState.values());m<h.length;m++)h[m].update(e);for(var g=0,_=r;g<_.length;g++){var v=_[g];if(!this.active)break;++f>nn&&V(`${this.Id}: event budget exceeded`);for(var y=0,b=this.program.rules;y<b.length;y++){var c=b[y];if(!this.active)break;if(!(c.event.kind!==v.event.kind||c.event.kind===`signal`&&c.event.id!==v.event.id||c.event.kind===`input`&&(c.event.action!==v.event.action||c.event.phase!==v.event.phase)||c.event.kind===`timer`&&c.event.id!==v.event.id||c.event.kind===`contact`&&(c.event.left!==v.event.left||c.event.right!==v.event.right||c.event.leftRole!==v.event.leftRole||c.event.rightRole!==v.event.rightRole||c.event.phase!==v.event.phase))&&c.conditions.every(function(e){return t.check(e)})){(n=this.onTrace)==null||n.call(this,c.id,v.event);for(var x=0,S=c.actions;x<S.length;x++){var C=S[x];if(!this.active)break;++p>rn&&V(`${this.Id}: action budget exceeded at ${c.id}`);try{this.run(C,v.deltaSeconds)}catch(e){throw Error(`${this.Id}/${c.id}: ${e instanceof Error?e.message:String(e)}`)}}}}}}catch(e){throw this.clearActive(),e}}},e.prototype.snapshot=function(){for(var e={},t=0,n=this.program.variables;t<n.length;t++){var r=n[t];r.scope===`save`&&(e[r.id]=this.get(r.id))}return{schemaVersion:1,programId:this.Id,variables:e}},e.prototype.restore=function(e){e?.schemaVersion===1&&e.programId===this.Id&&e.variables&&typeof e.variables==`object`||V(`${this.Id}: incompatible saved state`);var t=this.program.variables.filter(function(e){return e.scope===`save`});Object.keys(e.variables).sort().join(`|`)!==t.map(function(e){return e.id}).sort().join(`|`)&&V(`${this.Id}: saved variable set changed`);for(var n=0,r=t;n<r.length;n++){var i=r[n];on(i,e.variables[i.id],`${this.Id} saved ${i.id}`)}for(var a=0,o=t;a<o.length;a++){var i=o[a];this.values.set(i.id,e.variables[i.id])}},e.prototype.check=function(e){var t=this.get(e.variable),n=e.value;switch(e.operator){case`eq`:return t===n;case`ne`:return t!==n;case`lt`:return t<n;case`lte`:return t<=n;case`gt`:return t>n;case`gte`:return t>=n}},e.prototype.getTimeline=function(e){var t=this,n=this.timelineState.get(e);if(n)return n;for(var r=this.program.timelines.find(function(t){return t.id===e}),i=new tt(r.duration,r.loop),a=function(e){var n={};Object.defineProperty(n,"value",{set:function(n){return t.host.setTimelineProperty(e.object,e.property,n)}}),i.addTrack({target:n,property:`value`,keyframes:e.keyframes})},o=0,s=r.tracks;o<s.length;o++)a(s[o]);for(var c=function(e){i.addCue(e.time,function(){return t.emit(e.signal)})},l=0,u=r.cues;l<u.length;l++)c(u[l]);return this.timelineState.set(e,i),i},e.prototype.run=function(e,t){var n=this;if(e.kind===`set`)this.set(e.variable,e.value);else if(e.kind===`add`)this.set(e.variable,this.get(e.variable)+e.value);else if(e.kind===`emit`)this.emit(e.signal);else if(e.kind===`move-object`)this.host.moveObject(e.object,e.vx*t,e.vy*t);else if(e.kind===`move-grid-object`)this.host.moveGridObject(e.object,e.dc,e.dr);else if(e.kind===`interact-grid`)this.host.interactGrid(e.actor,e.target)&&this.emit(e.signal);else if(e.kind===`switch-scene`)this.host.switchScene(e.scene);else if(e.kind===`play-sound`)this.host.playSound(e.sound);else if(e.kind===`set-sprite`)this.host.setSprite(e.object,e.frame);else if(e.kind===`play-animation`)this.host.playAnimation(e.object,e.clip,e.restart??!1,e.direction);else if(e.kind===`set-velocity`)this.host.setVelocity(e.object,e.axis,e.value);else if(e.kind===`jump-object`)this.host.jumpObject(e.object,e.speed);else if(e.kind===`start-timer`){var r=this.timerState.get(e.timer);(!r.active||e.restart)&&(r.remaining=this.program.rules.find(function(t){return t.event.kind===`timer`&&t.event.id===e.timer}).event.seconds,r.active=!0)}else if(e.kind===`stop-timer`)this.timerState.get(e.timer).active=!1;else if(e.kind===`play-timeline`)this.getTimeline(e.timeline).play(e.restart??!0);else if(e.kind===`stop-timeline`)this.getTimeline(e.timeline).stop();else if(e.kind===`save-state`)this.host.saveState(e.slot,this.snapshot());else if(e.kind===`load-state`){var i=this.host.loadState(e.slot,this.Id);i||V(`${this.Id}: no saved state in slot ${e.slot}`),this.restore(i)}else this.extensions[e.id].run({deltaSeconds:t,get:function(e){return n.get(e)},set:function(e,t){return n.set(e,t)},emit:function(e){return n.emit(e)}},Object.freeze(d({},e.args)))},e})(),function(e){u(t,e);function t(t,n,r,i,a){var o=e.call(this,t,{id:n})||this;return o.game=r,o.layout=i,o.behaviorIds=a,o.mountedUi=null,o}return t.prototype.activateVisualBehaviors=function(){var t=this;if(!this.mountedUi){e.prototype.activateVisualBehaviors.call(this);try{for(var n={},r=function(e){e.command&&(n[e.command]=function(){for(var n,r=0,i=t.behaviorIds;r<i.length;r++){var a=i[r];(n=t.getVisualBehavior(a))==null||n.emit(e.command)}})},i=0,a=this.layout.nodes;i<a.length;i++){var o=a[i];r(o)}for(var s=0,c=this.layout.nodes;s<c.length;s++)for(var o=c[s],l=function(e){n[e.command]=function(){for(var n,r=0,i=t.behaviorIds;r<i.length;r++){var a=i[r];(n=t.getVisualBehavior(a))==null||n.emit(e.command)}}},u=0,d=o.choices??[];u<d.length;u++)l(d[u]);this.mountedUi=en(this.game,this.layout,{commands:n,accessibilityHost:this.game.Config.accessibilityHost})}catch(t){throw e.prototype.deactivateVisualBehaviors.call(this),t}}},t.prototype.deactivateVisualBehaviors=function(){var t;(t=this.mountedUi)==null||t.dispose(),this.mountedUi=null,e.prototype.deactivateVisualBehaviors.call(this)},t.prototype.onUpdate=function(t,n){var r;e.prototype.onUpdate.call(this,t,n),(r=this.mountedUi)==null||r.update(n)},t.prototype.onDraw=function(t,n){e.prototype.onDraw.call(this,t,n),this.refreshVisualLabels(),t.UI.draw(t.Viewport)},t.prototype.refreshVisualLabels=function(){for(var e=0,t=this.layout.nodes;e<t.length;e++){var n=t[e];if(n.variableBinding){var r=n.variableBinding.split(`.`),i=r[0],a=r[1],o=this.getVisualBehavior(i),s=this.mountedUi?.nodes.get(n.id);if(!o||!(s instanceof fe))throw Error(`Visual UI ${this.Id}/${n.id}: unavailable binding ${n.variableBinding}`);s.text=(n.text??``)+String(o.get(a))}}},t}(ht);async function cn(e,t,n,{signal:r,progress:i,clips:a=[]}={}){r?.throwIfAborted();let o=await fetch(n,{signal:r}),s;if(!o.ok)throw Error(`Failed to load `+t+` (`+o.status+`)`);if(o.body&&i){let e=new TransformStream({transform(e,t){e.byteLength&&i(),t.enqueue(e)}});s=await new Response(o.body.pipeThrough(e,{signal:r})).arrayBuffer()}else s=await o.arrayBuffer();r?.throwIfAborted();let c=await e.loadGLB(t,s,r),l=!1,u=()=>{l||(l=!0,e.status!==`disposed`&&e.unloadGLB(t))};try{r?.throwIfAborted();for(let e of a)if(!c.clips.some(t=>t.name===e))throw Error(`Missing clip `+t+`/`+e);return{asset:c,release:u}}catch(e){throw u(),e}}function ln(e,t){let n=`camera`in t?e.render(t):e.render2D(t);if(n.status!==`ready`)throw Error(`Viewport unavailable during preparation: `+n.status);return n}var un=`attached`,dn=1e3,fn=1001,pn=1002,mn=1003,hn=1004,gn=1005,_n=1006,vn=1007,yn=1008,bn=1009,xn=1010,Sn=1011,Cn=1012,wn=1013,Tn=1014,En=1015,er=1016,tr=1017,nr=1018,rr=35902,ir=35899,ar=1021,or=1022,sr=1023,cr=1026,lr=1027,ur=1028,dr=1029,fr=1030,pr=1031,mr=1033,hr=33776,gr=33777,_r=33778,vr=33779,yr=35840,br=35841,xr=35842,Sr=35843,Cr=36196,wr=37492,Tr=37496,Er=37808,ei=37809,ti=37810,ni=37811,ri=37812,ii=37813,ai=37814,oi=37815,si=37816,ci=37817,li=37818,ui=37819,di=37820,fi=37821,pi=36492,mi=36494,hi=36495,gi=36283,_i=36284,vi=36285,yi=36286,bi=2201,xi=2202,Si=2300,Ci=2301,wi=2302,Ti=2400,Ei=2401,ea=2402,ta=2500,na=2501,ra=3200,ia=3201,aa=`srgb`,oa=`srgb-linear`,sa=`linear`,ca=`srgb`,la=7680,ua=35044,da=35048,fa=2e3,pa=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},ma=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ha=1234567,ga=Math.PI/180,_a=180/Math.PI;function va(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(ma[e&255]+ma[e>>8&255]+ma[e>>16&255]+ma[e>>24&255]+`-`+ma[t&255]+ma[t>>8&255]+`-`+ma[t>>16&15|64]+ma[t>>24&255]+`-`+ma[n&63|128]+ma[n>>8&255]+`-`+ma[n>>16&255]+ma[n>>24&255]+ma[r&255]+ma[r>>8&255]+ma[r>>16&255]+ma[r>>24&255]).toLowerCase()}function U(e,t,n){return Math.max(t,Math.min(n,e))}function ya(e,t){return(e%t+t)%t}function ba(e,t,n){return(1-n)*e+n*t}function xa(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/0xffffffff;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/0x7fffffff,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function W(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*0xffffffff);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*0x7fffffff);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var Sa={DEG2RAD:ga,RAD2DEG:_a,generateUUID:va,clamp:U,euclideanModulo:ya,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:ba,damp:function(e,t,n,r){return ba(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(ya(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(ha=e);let t=ha+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*ga},radToDeg:function(e){return e*_a},isPowerOfTwo:function(e){return!(e&e-1)&&e!==0},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log(e)/Math.LN2)},floorPowerOfTwo:function(e){return 2**Math.floor(Math.log(e)/Math.LN2)},setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:console.warn(`THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:W,denormalize:xa},G=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(U(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ca=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0)e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;else if(o===1)e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;else{if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(U(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},K=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ta.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ta.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this.z=U(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this.z=U(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return wa.copy(this).projectOnVector(e),this.sub(wa)}reflect(e){return this.sub(wa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(U(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},wa=new K,Ta=new Ca,q=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Ea.makeScale(e,t)),this}rotate(e){return this.premultiply(Ea.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ea.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ea=new q;function eo(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function to(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function no(){let e=to(`canvas`);return e.style.display=`block`,e}var ro={};function io(e){e in ro||(ro[e]=!0,console.warn(e))}function ao(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var oo=new q().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),so=new q().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),J=function(){let e={enabled:!0,workingColorSpace:oa,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=co(e.r),e.g=co(e.g),e.b=co(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=lo(e.r),e.g=lo(e.g),e.b=lo(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?sa:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return io(`THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return io(`THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[oa]:{primaries:t,whitePoint:r,transfer:sa,toXYZ:oo,fromXYZ:so,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:aa},outputColorSpaceConfig:{drawingBufferColorSpace:aa}},[aa]:{primaries:t,whitePoint:r,transfer:ca,toXYZ:oo,fromXYZ:so,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:aa}}}),e}();function co(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function lo(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var uo,fo=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{uo===void 0&&(uo=to(`canvas`)),uo.width=e.width,uo.height=e.height;let t=uo.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=uo}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=to(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=co(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(co(t[e]/255)*255):t[e]=co(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},po=0,mo=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:po++}),this.uuid=va(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ho(r[t].image)):e.push(ho(r[t]))}else e=ho(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ho(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?fo.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}var go=0,_o=new K,vo=class e extends pa{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=fn,i=fn,a=_n,o=yn,s=sr,c=bn,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:go++}),this.uuid=va(),this.name=``,this.source=new mo(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new G(0,0),this.repeat=new G(1,1),this.center=new G(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new q,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(_o).x}get height(){return this.source.getSize(_o).y}get depth(){return this.source.getSize(_o).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case dn:e.x-=Math.floor(e.x);break;case fn:e.x=e.x<0?0:1;break;case pn:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case dn:e.y-=Math.floor(e.y);break;case fn:e.y=e.y<0?0:1;break;case pn:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};vo.DEFAULT_IMAGE=null,vo.DEFAULT_MAPPING=300,vo.DEFAULT_ANISOTROPY=1;var yo=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this.z=U(this.z,e.z,t.z),this.w=U(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this.z=U(this.z,e,t),this.w=U(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},bo=class extends pa{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:_n,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new yo(0,0,e,t),this.scissorTest=!1,this.viewport=new yo(0,0,e,t);let r=new vo({width:e,height:t,depth:n.depth});this.textures=[];let i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:_n,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new mo(n)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},xo=class extends bo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},So=class extends vo{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=mn,this.minFilter=mn,this.wrapR=fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Co=class extends vo{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=mn,this.minFilter=mn,this.wrapR=fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},wo=class{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Eo.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Eo.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Eo.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Eo):Eo.fromBufferAttribute(r,t),Eo.applyMatrix4(e.matrixWorld),this.expandByPoint(Eo);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),es.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),es.copy(e.boundingBox)),es.applyMatrix4(e.matrixWorld),this.union(es)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Eo),Eo.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ss),cs.subVectors(this.max,ss),ts.subVectors(e.a,ss),ns.subVectors(e.b,ss),rs.subVectors(e.c,ss),is.subVectors(ns,ts),as.subVectors(rs,ns),os.subVectors(ts,rs);let t=[0,-is.z,is.y,0,-as.z,as.y,0,-os.z,os.y,is.z,0,-is.x,as.z,0,-as.x,os.z,0,-os.x,-is.y,is.x,0,-as.y,as.x,0,-os.y,os.x,0];return!ds(t,ts,ns,rs,cs)||(t=[1,0,0,0,1,0,0,0,1],!ds(t,ts,ns,rs,cs))?!1:(ls.crossVectors(is,as),t=[ls.x,ls.y,ls.z],ds(t,ts,ns,rs,cs))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Eo).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Eo).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(To[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),To[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),To[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),To[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),To[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),To[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),To[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),To[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(To)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},To=[new K,new K,new K,new K,new K,new K,new K,new K],Eo=new K,es=new wo,ts=new K,ns=new K,rs=new K,is=new K,as=new K,os=new K,ss=new K,cs=new K,ls=new K,us=new K;function ds(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){us.fromArray(e,a);let o=i.x*Math.abs(us.x)+i.y*Math.abs(us.y)+i.z*Math.abs(us.z),s=t.dot(us),c=n.dot(us),l=r.dot(us);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var fs=new wo,ps=new K,ms=new K,hs=class{constructor(e=new K,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?fs.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ps.subVectors(e,this.center);let t=ps.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ps,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ms.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ps.copy(e.center).add(ms)),this.expandByPoint(ps.copy(e.center).sub(ms))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},gs=new K,_s=new K,vs=new K,ys=new K,bs=new K,xs=new K,Ss=new K,Cs=class{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,gs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=gs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(gs.copy(this.origin).addScaledVector(this.direction,t),gs.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){_s.copy(e).add(t).multiplyScalar(.5),vs.copy(t).sub(e).normalize(),ys.copy(this.origin).sub(_s);let i=e.distanceTo(t)*.5,a=-this.direction.dot(vs),o=ys.dot(this.direction),s=-ys.dot(vs),c=ys.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(_s).addScaledVector(vs,d),f}intersectSphere(e,t){gs.subVectors(e.center,this.origin);let n=gs.dot(this.direction),r=gs.dot(gs)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,gs)!==null}intersectTriangle(e,t,n,r,i){bs.subVectors(t,e),xs.subVectors(n,e),Ss.crossVectors(bs,xs);let a=this.direction.dot(Ss),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ys.subVectors(this.origin,e);let s=o*this.direction.dot(xs.crossVectors(ys,xs));if(s<0)return null;let c=o*this.direction.dot(bs.cross(ys));if(c<0||s+c>a)return null;let l=-o*ys.dot(Ss);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Y=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/ws.setFromMatrixColumn(e,0).length(),i=1/ws.setFromMatrixColumn(e,1).length(),a=1/ws.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Es,e,ec)}lookAt(e,t,n){let r=this.elements;return rc.subVectors(e,t),rc.lengthSq()===0&&(rc.z=1),rc.normalize(),tc.crossVectors(n,rc),tc.lengthSq()===0&&(Math.abs(n.z)===1?rc.x+=1e-4:rc.z+=1e-4,rc.normalize(),tc.crossVectors(n,rc)),tc.normalize(),nc.crossVectors(rc,tc),r[0]=tc.x,r[4]=nc.x,r[8]=rc.x,r[1]=tc.y,r[5]=nc.y,r[9]=rc.y,r[2]=tc.z,r[6]=nc.z,r[10]=rc.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*M+c*ne,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*M+f*ne,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*M+g*ne,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*M+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=ws.set(r[0],r[1],r[2]).length(),a=ws.set(r[4],r[5],r[6]).length(),o=ws.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],Ts.copy(this);let s=1/i,c=1/a,l=1/o;return Ts.elements[0]*=s,Ts.elements[1]*=s,Ts.elements[2]*=s,Ts.elements[4]*=c,Ts.elements[5]*=c,Ts.elements[6]*=c,Ts.elements[8]*=l,Ts.elements[9]*=l,Ts.elements[10]*=l,t.setFromRotationMatrix(Ts),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=fa,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=fa,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ws=new K,Ts=new Y,Es=new K(0,0,0),ec=new K(1,1,1),tc=new K,nc=new K,rc=new K,ic=new Y,ac=new Ca,oc=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(U(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-U(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(U(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-U(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(U(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-U(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ic.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ic,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ac.setFromEuler(this),this.setFromQuaternion(ac,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};oc.DEFAULT_ORDER=`XYZ`;var sc=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},cc=0,lc=new K,uc=new Ca,dc=new Y,fc=new K,pc=new K,mc=new K,hc=new Ca,gc=new K(1,0,0),_c=new K(0,1,0),vc=new K(0,0,1),yc={type:`added`},bc={type:`removed`},xc={type:`childadded`,child:null},Sc={type:`childremoved`,child:null},Cc=class e extends pa{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cc++}),this.uuid=va(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new K,n=new oc,r=new Ca,i=new K(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Y},normalMatrix:{value:new q}}),this.matrix=new Y,this.matrixWorld=new Y,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new sc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return uc.setFromAxisAngle(e,t),this.quaternion.multiply(uc),this}rotateOnWorldAxis(e,t){return uc.setFromAxisAngle(e,t),this.quaternion.premultiply(uc),this}rotateX(e){return this.rotateOnAxis(gc,e)}rotateY(e){return this.rotateOnAxis(_c,e)}rotateZ(e){return this.rotateOnAxis(vc,e)}translateOnAxis(e,t){return lc.copy(e).applyQuaternion(this.quaternion),this.position.add(lc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(gc,e)}translateY(e){return this.translateOnAxis(_c,e)}translateZ(e){return this.translateOnAxis(vc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(dc.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?fc.copy(e):fc.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),pc.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?dc.lookAt(pc,fc,this.up):dc.lookAt(fc,pc,this.up),this.quaternion.setFromRotationMatrix(dc),r&&(dc.extractRotation(r.matrixWorld),uc.setFromRotationMatrix(dc),this.quaternion.premultiply(uc.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(yc),xc.child=e,this.dispatchEvent(xc),xc.child=null):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(bc),Sc.child=e,this.dispatchEvent(Sc),Sc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),dc.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),dc.multiply(e.parent.matrixWorld)),e.applyMatrix4(dc),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(yc),xc.child=e,this.dispatchEvent(xc),xc.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pc,e,mc),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pc,hc,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};Cc.DEFAULT_UP=new K(0,1,0),Cc.DEFAULT_MATRIX_AUTO_UPDATE=!0,Cc.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var wc=new K,Tc=new K,Ec=new K,el=new K,tl=new K,nl=new K,rl=new K,il=new K,al=new K,ol=new K,sl=new yo,cl=new yo,ll=new yo,ul=class e{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),wc.subVectors(e,t),r.cross(wc);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){wc.subVectors(r,t),Tc.subVectors(n,t),Ec.subVectors(e,t);let a=wc.dot(wc),o=wc.dot(Tc),s=wc.dot(Ec),c=Tc.dot(Tc),l=Tc.dot(Ec),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,el)!==null&&el.x>=0&&el.y>=0&&el.x+el.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,el)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,el.x),s.addScaledVector(a,el.y),s.addScaledVector(o,el.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return sl.setScalar(0),cl.setScalar(0),ll.setScalar(0),sl.fromBufferAttribute(e,t),cl.fromBufferAttribute(e,n),ll.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(sl,i.x),a.addScaledVector(cl,i.y),a.addScaledVector(ll,i.z),a}static isFrontFacing(e,t,n,r){return wc.subVectors(n,t),Tc.subVectors(e,t),wc.cross(Tc).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return wc.subVectors(this.c,this.b),Tc.subVectors(this.a,this.b),wc.cross(Tc).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;tl.subVectors(r,n),nl.subVectors(i,n),il.subVectors(e,n);let s=tl.dot(il),c=nl.dot(il);if(s<=0&&c<=0)return t.copy(n);al.subVectors(e,r);let l=tl.dot(al),u=nl.dot(al);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(tl,a);ol.subVectors(e,i);let f=tl.dot(ol),p=nl.dot(ol);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(nl,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return rl.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(rl,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(tl,a).addScaledVector(nl,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},dl={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},fl={h:0,s:0,l:0},pl={h:0,s:0,l:0};function ml(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var X=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=aa){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,J.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=J.workingColorSpace){return this.r=e,this.g=t,this.b=n,J.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=J.workingColorSpace){if(e=ya(e,1),t=U(t,0,1),n=U(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=ml(i,r,e+1/3),this.g=ml(i,r,e),this.b=ml(i,r,e-1/3)}return J.colorSpaceToWorking(this,r),this}setStyle(e,t=aa){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=aa){let n=dl[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=co(e.r),this.g=co(e.g),this.b=co(e.b),this}copyLinearToSRGB(e){return this.r=lo(e.r),this.g=lo(e.g),this.b=lo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=aa){return J.workingToColorSpace(hl.copy(this),e),Math.round(U(hl.r*255,0,255))*65536+Math.round(U(hl.g*255,0,255))*256+Math.round(U(hl.b*255,0,255))}getHexString(e=aa){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=J.workingColorSpace){J.workingToColorSpace(hl.copy(this),t);let n=hl.r,r=hl.g,i=hl.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=J.workingColorSpace){return J.workingToColorSpace(hl.copy(this),t),e.r=hl.r,e.g=hl.g,e.b=hl.b,e}getStyle(e=aa){J.workingToColorSpace(hl.copy(this),e);let t=hl.r,n=hl.g,r=hl.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(fl),this.setHSL(fl.h+e,fl.s+t,fl.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(fl),e.getHSL(pl);let n=ba(fl.h,pl.h,t),r=ba(fl.s,pl.s,t),i=ba(fl.l,pl.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},hl=new X;X.NAMES=dl;var gl=0,_l=class extends pa{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gl++}),this.uuid=va(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new X(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=la,this.stencilZFail=la,this.stencilZPass=la,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},vl=class extends _l{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new X(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new oc,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},yl=new K,bl=new G,xl=0,Sl=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:xl++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=ua,this.updateRanges=[],this.gpuType=En,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)bl.fromBufferAttribute(this,t),bl.applyMatrix3(e),this.setXY(t,bl.x,bl.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)yl.fromBufferAttribute(this,t),yl.applyMatrix3(e),this.setXYZ(t,yl.x,yl.y,yl.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)yl.fromBufferAttribute(this,t),yl.applyMatrix4(e),this.setXYZ(t,yl.x,yl.y,yl.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)yl.fromBufferAttribute(this,t),yl.applyNormalMatrix(e),this.setXYZ(t,yl.x,yl.y,yl.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)yl.fromBufferAttribute(this,t),yl.transformDirection(e),this.setXYZ(t,yl.x,yl.y,yl.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=xa(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=W(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=xa(t,this.array)),t}setX(e,t){return this.normalized&&(t=W(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=xa(t,this.array)),t}setY(e,t){return this.normalized&&(t=W(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=xa(t,this.array)),t}setZ(e,t){return this.normalized&&(t=W(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=xa(t,this.array)),t}setW(e,t){return this.normalized&&(t=W(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=W(t,this.array),n=W(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=W(t,this.array),n=W(n,this.array),r=W(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=W(t,this.array),n=W(n,this.array),r=W(r,this.array),i=W(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},Cl=class extends Sl{constructor(e,t,n){super(new Uint16Array(e),t,n)}},wl=class extends Sl{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Tl=class extends Sl{constructor(e,t,n){super(new Float32Array(e),t,n)}},El=0,eu=new Y,tu=new Cc,nu=new K,ru=new wo,iu=new wo,au=new K,ou=class e extends pa{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:El++}),this.uuid=va(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(eo(e)?wl:Cl)(e,1):e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new q().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return eu.makeRotationFromQuaternion(e),this.applyMatrix4(eu),this}rotateX(e){return eu.makeRotationX(e),this.applyMatrix4(eu),this}rotateY(e){return eu.makeRotationY(e),this.applyMatrix4(eu),this}rotateZ(e){return eu.makeRotationZ(e),this.applyMatrix4(eu),this}translate(e,t,n){return eu.makeTranslation(e,t,n),this.applyMatrix4(eu),this}scale(e,t,n){return eu.makeScale(e,t,n),this.applyMatrix4(eu),this}lookAt(e){return tu.lookAt(e),tu.updateMatrix(),this.applyMatrix4(tu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(nu).negate(),this.translate(nu.x,nu.y,nu.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Tl(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&console.warn(`THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ru.setFromBufferAttribute(n),this.morphTargetsRelative?(au.addVectors(this.boundingBox.min,ru.min),this.boundingBox.expandByPoint(au),au.addVectors(this.boundingBox.max,ru.max),this.boundingBox.expandByPoint(au)):(this.boundingBox.expandByPoint(ru.min),this.boundingBox.expandByPoint(ru.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new K,1/0);else if(e){let n=this.boundingSphere.center;if(ru.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];iu.setFromBufferAttribute(n),this.morphTargetsRelative?(au.addVectors(ru.min,iu.min),ru.expandByPoint(au),au.addVectors(ru.max,iu.max),ru.expandByPoint(au)):(ru.expandByPoint(iu.min),ru.expandByPoint(iu.max))}ru.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)au.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(au));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)au.fromBufferAttribute(a,t),o&&(nu.fromBufferAttribute(e,t),au.add(nu)),r=Math.max(r,n.distanceToSquared(au))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new Sl(new Float32Array(4*n.count),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new K,s[e]=new K;let c=new K,l=new K,u=new K,d=new G,f=new G,p=new G,m=new K,h=new K;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new K,y=new K,b=new K,x=new K;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new Sl(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new K,i=new K,a=new K,o=new K,s=new K,c=new K,l=new K,u=new K;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)au.fromBufferAttribute(e,t),au.normalize(),e.setXYZ(t,au.x,au.y,au.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Sl(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},su=new Y,cu=new Cs,lu=new hs,uu=new K,du=new K,fu=new K,pu=new K,mu=new K,hu=new K,gu=new K,_u=new K,vu=class extends Cc{constructor(e=new ou,t=new vl){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){hu.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(mu.fromBufferAttribute(s,e),a?hu.addScaledVector(mu,r):hu.addScaledVector(mu.sub(t),r))}t.add(hu)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),lu.copy(n.boundingSphere),lu.applyMatrix4(i),cu.copy(e.ray).recast(e.near),lu.containsPoint(cu.origin)===!1&&(cu.intersectSphere(lu,uu)===null||cu.origin.distanceToSquared(uu)>(e.far-e.near)**2)||(su.copy(i).invert(),cu.copy(e.ray).applyMatrix4(su),(n.boundingBox===null||cu.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,cu)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=bu(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=bu(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=bu(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=bu(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function yu(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;_u.copy(s),_u.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(_u);return c<n.near||c>n.far?null:{distance:c,point:_u.clone(),object:e}}function bu(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,du),e.getVertexPosition(c,fu),e.getVertexPosition(l,pu);let u=yu(e,t,n,r,du,fu,pu,gu);if(u){let e=new K;ul.getBarycoord(gu,du,fu,pu,e),i&&(u.uv=ul.getInterpolatedAttribute(i,s,c,l,e,new G)),a&&(u.uv1=ul.getInterpolatedAttribute(a,s,c,l,e,new G)),o&&(u.normal=ul.getInterpolatedAttribute(o,s,c,l,e,new K),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new K,materialIndex:0};ul.getNormal(du,fu,pu,t.normal),u.face=t,u.barycoord=e}return u}var xu=class e extends ou{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Tl(c,3)),this.setAttribute(`normal`,new Tl(l,3)),this.setAttribute(`uv`,new Tl(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new K;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Su(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function Cu(e){let t={};for(let n=0;n<e.length;n++){let r=Su(e[n]);for(let e in r)t[e]=r[e]}return t}function wu(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Tu(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:J.workingColorSpace}var Eu={clone:Su,merge:Cu},ed=`
void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,td=`
void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}
`,nd=class extends _l{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ed,this.fragmentShader=td,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Su(e.uniforms),this.uniformsGroups=wu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},rd=class extends Cc{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Y,this.projectionMatrix=new Y,this.projectionMatrixInverse=new Y,this.coordinateSystem=fa,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},id=new K,ad=new G,od=new G,sd=class extends rd{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=_a*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ga*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return _a*2*Math.atan(Math.tan(ga*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){id.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(id.x,id.y).multiplyScalar(-e/id.z),id.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(id.x,id.y).multiplyScalar(-e/id.z)}getViewSize(e,t){return this.getViewBounds(e,ad,od),t.subVectors(od,ad)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ga*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},cd=-90,ld=1,ud=class extends Cc{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new sd(cd,ld,e,t);r.layers=this.layers,this.add(r);let i=new sd(cd,ld,e,t);i.layers=this.layers,this.add(i);let a=new sd(cd,ld,e,t);a.layers=this.layers,this.add(a);let o=new sd(cd,ld,e,t);o.layers=this.layers,this.add(o);let s=new sd(cd,ld,e,t);s.layers=this.layers,this.add(s);let c=new sd(cd,ld,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},dd=class extends vo{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},fd=class extends xo{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new dd(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new xu(5,5,5),i=new nd({name:`CubemapFromEquirect`,uniforms:Su(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new vu(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=_n),new ud(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},pd=class extends Cc{constructor(){super(),this.isGroup=!0,this.type=`Group`}},md=class extends Cc{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new oc,this.environmentIntensity=1,this.environmentRotation=new oc,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},hd=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=ua,this.updateRanges=[],this.version=0,this.uuid=va()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=va()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=va()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},gd=new K,_d=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)gd.fromBufferAttribute(this,t),gd.applyMatrix4(e),this.setXYZ(t,gd.x,gd.y,gd.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gd.fromBufferAttribute(this,t),gd.applyNormalMatrix(e),this.setXYZ(t,gd.x,gd.y,gd.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gd.fromBufferAttribute(this,t),gd.transformDirection(e),this.setXYZ(t,gd.x,gd.y,gd.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=xa(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=W(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=W(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=W(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=W(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=W(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=xa(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=xa(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=xa(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=xa(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=W(t,this.array),n=W(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=W(t,this.array),n=W(n,this.array),r=W(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=W(t,this.array),n=W(n,this.array),r=W(r,this.array),i=W(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){console.log(`THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new Sl(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log(`THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},vd=new K,yd=new yo,bd=new yo,xd=new K,Sd=new Y,Cd=new K,wd=new hs,Td=new Y,Ed=new Cs,ef=class extends vu{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=un,this.bindMatrix=new Y,this.bindMatrixInverse=new Y,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new wo),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,Cd),this.boundingBox.expandByPoint(Cd)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new hs),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,Cd),this.boundingSphere.expandByPoint(Cd)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),wd.copy(this.boundingSphere),wd.applyMatrix4(r),e.ray.intersectsSphere(wd)!==!1&&(Td.copy(r).invert(),Ed.copy(e.ray).applyMatrix4(Td),this.boundingBox===null||Ed.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,Ed))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new yo,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn(`THREE.SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;yd.fromBufferAttribute(r.attributes.skinIndex,e),bd.fromBufferAttribute(r.attributes.skinWeight,e),vd.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let e=0;e<4;e++){let r=bd.getComponent(e);if(r!==0){let i=yd.getComponent(e);Sd.multiplyMatrices(n.bones[i].matrixWorld,n.boneInverses[i]),t.addScaledVector(xd.copy(vd).applyMatrix4(Sd),r)}}return t.applyMatrix4(this.bindMatrixInverse)}},tf=class extends Cc{constructor(){super(),this.isBone=!0,this.type=`Bone`}},nf=class extends vo{constructor(e=null,t=1,n=1,r,i,a,o,s,c=mn,l=mn,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},rf=new Y,af=new Y,of=class e{constructor(e=[],t=[]){this.uuid=va(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn(`THREE.Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new Y)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new Y;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:af;rf.multiplyMatrices(i,t[r]),rf.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new nf(t,e,e,sr,En);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(console.warn(`THREE.Skeleton: No bone found with UUID:`,r),i=new tf),this.bones.push(i),this.boneInverses.push(new Y().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},sf=new K,cf=new K,lf=new q,uf=class{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=sf.subVectors(n,t).cross(cf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(sf),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||lf.getNormalMatrix(e),r=this.coplanarPoint(sf).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},df=new hs,ff=new G(.5,.5),pf=new K,mf=class{constructor(e=new uf,t=new uf,n=new uf,r=new uf,i=new uf,a=new uf){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=fa,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),df.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),df.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(df)}intersectsSprite(e){return df.center.set(0,0,0),df.radius=.7071067811865476+ff.distanceTo(e.center),df.applyMatrix4(e.matrixWorld),this.intersectsSphere(df)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(pf.x=r.normal.x>0?e.max.x:e.min.x,pf.y=r.normal.y>0?e.max.y:e.min.y,pf.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(pf)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},hf=class extends _l{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new X(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},gf=new K,_f=new K,vf=new Y,yf=new Cs,bf=new hs,xf=new K,Sf=new K,Cf=class extends Cc{constructor(e=new ou,t=new hf){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)gf.fromBufferAttribute(t,e-1),_f.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=gf.distanceTo(_f);e.setAttribute(`lineDistance`,new Tl(n,1))}else console.warn(`THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bf.copy(n.boundingSphere),bf.applyMatrix4(r),bf.radius+=i,e.ray.intersectsSphere(bf)===!1)return;vf.copy(r).invert(),yf.copy(e.ray).applyMatrix4(vf);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=wf(this,e,yf,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=wf(this,e,yf,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=wf(this,e,yf,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=wf(this,e,yf,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function wf(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(gf.fromBufferAttribute(s,i),_f.fromBufferAttribute(s,a),n.distanceSqToSegment(gf,_f,xf,Sf)>r)return;xf.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(xf);if(!(c<t.near||c>t.far))return{distance:c,point:Sf.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Tf=new K,Ef=new K,ep=class extends Cf{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Tf.fromBufferAttribute(t,e),Ef.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Tf.distanceTo(Ef);e.setAttribute(`lineDistance`,new Tl(n,1))}else console.warn(`THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},tp=class extends vo{constructor(e,t){super({width:e,height:t}),this.isFramebufferTexture=!0,this.magFilter=mn,this.minFilter=mn,this.generateMipmaps=!1,this.needsUpdate=!0}},np=class extends vo{constructor(e,t,n=Tn,r,i,a,o=mn,s=mn,c,l=cr,u=1){if(l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new mo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},rp=class e extends ou{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Tl(p,3)),this.setAttribute(`normal`,new Tl(m,3)),this.setAttribute(`uv`,new Tl(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ip=class e extends ou{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new K,d=new K,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Tl(p,3)),this.setAttribute(`normal`,new Tl(m,3)),this.setAttribute(`uv`,new Tl(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},ap=class extends _l{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new X(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new X(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new oc,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},op=class extends _l{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ra,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},sp=class extends _l{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function cp(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function lp(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function up(e){let t=e.length,n=Array(t);for(let e=0;e!==t;++e)n[e]=e;return n.sort(function(t,n){return e[t]-e[n]}),n}function dp(e,t,n){let r=e.length,i=new e.constructor(r);for(let a=0,o=0;o!==r;++a){let r=n[a]*t;for(let n=0;n!==t;++n)i[o++]=e[r+n]}return i}function fp(e,t,n,r){let i=1,a=e[0];for(;a!==void 0&&a[r]===void 0;)a=e[i++];if(a===void 0)return;let o=a[r];if(o!==void 0){if(Array.isArray(o))do(o=a[r])!==void 0&&(t.push(a.time),n.push(...o)),a=e[i++];while(a!==void 0);else if(o.toArray!==void 0)do(o=a[r])!==void 0&&(t.push(a.time),o.toArray(n,n.length)),a=e[i++];while(a!==void 0);else do(o=a[r])!==void 0&&(t.push(a.time),n.push(o)),a=e[i++];while(a!==void 0)}}var pp=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},mp=class extends pp{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ti,endingEnd:Ti}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ei:i=e,o=2*t-n;break;case ea:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Ei:a=e,s=2*n-t;break;case ea:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},hp=class extends pp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},gp=class extends pp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},_p=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=cp(t,this.TimeBufferType),this.values=cp(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:cp(e.times,Array),values:cp(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new gp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new hp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new mp(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Si:t=this.InterpolantFactoryMethodDiscrete;break;case Ci:t=this.InterpolantFactoryMethodLinear;break;case wi:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Si;case this.InterpolantFactoryMethodLinear:return Ci;case this.InterpolantFactoryMethodSmooth:return wi}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&lp(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===wi,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};_p.prototype.ValueTypeName=``,_p.prototype.TimeBufferType=Float32Array,_p.prototype.ValueBufferType=Float32Array,_p.prototype.DefaultInterpolation=Ci;var vp=class extends _p{constructor(e,t,n){super(e,t,n)}};vp.prototype.ValueTypeName=`bool`,vp.prototype.ValueBufferType=Array,vp.prototype.DefaultInterpolation=Si,vp.prototype.InterpolantFactoryMethodLinear=void 0,vp.prototype.InterpolantFactoryMethodSmooth=void 0;var yp=class extends _p{constructor(e,t,n,r){super(e,t,n,r)}};yp.prototype.ValueTypeName=`color`;var bp=class extends _p{constructor(e,t,n,r){super(e,t,n,r)}};bp.prototype.ValueTypeName=`number`;var xp=class extends pp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Ca.slerpFlat(i,0,a,c-o,a,c,s);return i}},Sp=class extends _p{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new xp(this.times,this.values,this.getValueSize(),e)}};Sp.prototype.ValueTypeName=`quaternion`,Sp.prototype.InterpolantFactoryMethodSmooth=void 0;var Cp=class extends _p{constructor(e,t,n){super(e,t,n)}};Cp.prototype.ValueTypeName=`string`,Cp.prototype.ValueBufferType=Array,Cp.prototype.DefaultInterpolation=Si,Cp.prototype.InterpolantFactoryMethodLinear=void 0,Cp.prototype.InterpolantFactoryMethodSmooth=void 0;var wp=class extends _p{constructor(e,t,n,r){super(e,t,n,r)}};wp.prototype.ValueTypeName=`vector`;var Tp=class{constructor(e=``,t=-1,n=[],r=ta){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=va(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let e=0,i=n.length;e!==i;++e)t.push(em(n[e]).scale(r));let i=new this(e.name,e.duration,t,e.blendMode);return i.uuid=e.uuid,i.userData=JSON.parse(e.userData||`{}`),i}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let e=0,r=n.length;e!==r;++e)t.push(_p.toJSON(n[e]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let i=t.length,a=[];for(let e=0;e<i;e++){let o=[],s=[];o.push((e+i-1)%i,e,(e+1)%i),s.push(0,1,0);let c=up(o);o=dp(o,1,c),s=dp(s,1,c),!r&&o[0]===0&&(o.push(i),s.push(s[0])),a.push(new bp(`.morphTargetInfluences[`+t[e].name+`]`,o,s).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let t=e;n=t.geometry&&t.geometry.animations||t.animations}for(let e=0;e<n.length;e++)if(n[e].name===t)return n[e];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},i=/^([\w-]*?)([\d]+)$/;for(let t=0,n=e.length;t<n;t++){let n=e[t],a=n.name.match(i);if(a&&a.length>1){let e=a[1],t=r[e];t||(r[e]=t=[]),t.push(n)}}let a=[];for(let e in r)a.push(this.CreateFromMorphTargetSequence(e,r[e],t,n));return a}static parseAnimation(e,t){if(console.warn(`THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185`),!e)return console.error(`THREE.AnimationClip: No animation in JSONLoader data.`),null;let n=function(e,t,n,r,i){if(n.length!==0){let a=[],o=[];fp(n,a,o,r),a.length!==0&&i.push(new e(t,a,o))}},r=[],i=e.name||`default`,a=e.fps||30,o=e.blendMode,s=e.length||-1,c=e.hierarchy||[];for(let e=0;e<c.length;e++){let i=c[e].keys;if(i&&i.length!==0){if(i[0].morphTargets){let e={},t=0;for(;t<i.length;t++)if(i[t].morphTargets)for(let n=0;n<i[t].morphTargets.length;n++)e[i[t].morphTargets[n]]=-1;for(let n in e){let e=[],a=[];for(let r=0;r!==i[t].morphTargets.length;++r){let r=i[t];e.push(r.time),a.push(+(r.morphTarget===n))}r.push(new bp(`.morphTargetInfluence[`+n+`]`,e,a))}s=e.length*a}else{let a=`.bones[`+t[e].name+`]`;n(wp,a+`.position`,i,`pos`,r),n(Sp,a+`.quaternion`,i,`rot`,r),n(wp,a+`.scale`,i,`scl`,r)}}}return r.length===0?null:new this(i,s,r,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let e=this.tracks[n];t=Math.max(t,e.times[e.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e&&=this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Ep(e){switch(e.toLowerCase()){case`scalar`:case`double`:case`float`:case`number`:case`integer`:return bp;case`vector`:case`vector2`:case`vector3`:case`vector4`:return wp;case`color`:return yp;case`quaternion`:return Sp;case`bool`:case`boolean`:return vp;case`string`:return Cp}throw Error(`THREE.KeyframeTrack: Unsupported typeName: `+e)}function em(e){if(e.type===void 0)throw Error(`THREE.KeyframeTrack: track type undefined, can not parse`);let t=Ep(e.type);if(e.times===void 0){let t=[],n=[];fp(e.keys,t,n,`value`),e.times=t,e.values=n}return t.parse===void 0?new t(e.name,e.times,e.values,e.interpolation):t.parse(e)}var tm=class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},nm=new tm,rm=class extends Cc{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new X(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},im=new Y,am=new K,om=new K,sm=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new G(512,512),this.mapType=bn,this.map=null,this.mapPass=null,this.matrix=new Y,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new mf,this._frameExtents=new G(1,1),this._viewportCount=1,this._viewports=[new yo(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;am.setFromMatrixPosition(e.matrixWorld),t.position.copy(am),om.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(om),t.updateMatrixWorld(),im.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(im,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(im)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},cm=class extends rd{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},lm=class extends sm{constructor(){super(new cm(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},um=class extends rm{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Cc.DEFAULT_UP),this.updateMatrix(),this.target=new Cc,this.shadow=new lm}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},dm=class extends rm{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},fm=class extends ou{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},pm=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let r,i,a;switch(t){case`quaternion`:r=this._slerp,i=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case`string`:case`bool`:r=this._select,i=this._select,a=this._setAdditiveIdentityOther,this.buffer=Array(n*5);break;default:r=this._lerp,i=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=r,this._mixBufferRegionAdditive=i,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,r=this.valueSize,i=e*r+r,a=this.cumulativeWeight;if(a===0){for(let e=0;e!==r;++e)n[i+e]=n[e];a=t}else{a+=t;let e=t/a;this._mixBufferRegion(n,i,0,e,r)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,r=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,r,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,r=e*t+t,i=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,i<1){let e=t*this._origIndex;this._mixBufferRegion(n,r,e,1-i,t)}a>0&&this._mixBufferRegionAdditive(n,r,this._addIndex*t,1,t);for(let e=t,i=t+t;e!==i;++e)if(n[e]!==n[e+t]){o.setValue(n,r);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,r=n*this._origIndex;e.getValue(t,r);for(let e=n,i=r;e!==i;++e)t[e]=t[r+e%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,r,i){if(r>=.5)for(let r=0;r!==i;++r)e[t+r]=e[n+r]}_slerp(e,t,n,r){Ca.slerpFlat(e,t,e,t,e,n,r)}_slerpAdditive(e,t,n,r,i){let a=this._workIndex*i;Ca.multiplyQuaternionsFlat(e,a,e,t,e,n),Ca.slerpFlat(e,t,e,t,e,a,r)}_lerp(e,t,n,r,i){let a=1-r;for(let o=0;o!==i;++o){let i=t+o;e[i]=e[i]*a+e[n+o]*r}}_lerpAdditive(e,t,n,r,i){for(let a=0;a!==i;++a){let i=t+a;e[i]=e[i]+e[n+a]*r}}},mm=RegExp(`[\\[\\]\\.:\\/]`,`g`),hm=`[^\\[\\]\\.:\\/]`,gm=`((?:WC+[\\/:])*)`.replace(`WC`,hm),_m=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,hm),vm=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,hm),ym=RegExp(`^`+gm+`([^\\[\\]:\\/]+)?`+_m+vm+`$`),bm=[`material`,`materials`,`bones`,`map`],xm=class{constructor(e,t,n){let r=n||Sm.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Sm=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(mm,``)}static parseTrackName(e){let t=ym.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);bm.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Sm.Composite=xm,Sm.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Sm.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Sm.prototype.GetterByBindingType=[Sm.prototype._getValue_direct,Sm.prototype._getValue_array,Sm.prototype._getValue_arrayElement,Sm.prototype._getValue_toArray],Sm.prototype.SetterByBindingTypeAndVersioning=[[Sm.prototype._setValue_direct,Sm.prototype._setValue_direct_setNeedsUpdate,Sm.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Sm.prototype._setValue_array,Sm.prototype._setValue_array_setNeedsUpdate,Sm.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Sm.prototype._setValue_arrayElement,Sm.prototype._setValue_arrayElement_setNeedsUpdate,Sm.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Sm.prototype._setValue_fromArray,Sm.prototype._setValue_fromArray_setNeedsUpdate,Sm.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Cm=class{constructor(e,t,n=null,r=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=r;let i=t.tracks,a=i.length,o=Array(a),s={endingStart:Ti,endingEnd:Ti};for(let e=0;e!==a;++e){let t=i[e].createInterpolant(null);o[e]=t,t.settings=s}this._interpolantSettings=s,this._interpolants=o,this._propertyBindings=Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=bi,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let n=this._clip.duration,r=e._clip.duration,i=r/n,a=n/r;e.warp(1,i,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let r=this._mixer,i=r.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=r._lendControlInterpolant(),this._timeScaleInterpolant=o);let s=o.parameterPositions,c=o.sampleValues;return s[0]=i,s[1]=i+n,c[0]=e/a,c[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,r){if(!this.enabled){this._updateWeight(e);return}let i=this._startTime;if(i!==null){let r=(e-i)*n;r<0||n===0?t=0:(this._startTime=null,t=n*r)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let e=this._interpolants,t=this._propertyBindings;switch(this.blendMode){case na:for(let n=0,r=e.length;n!==r;++n)e[n].evaluate(a),t[n].accumulateAdditive(o);break;case ta:default:for(let n=0,i=e.length;n!==i;++n)e[n].evaluate(a),t[n].accumulate(r,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let r=n.evaluate(e)[0];t*=r,e>n.parameterPositions[1]&&(this.stopFading(),r===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let r=n.evaluate(e)[0];t*=r,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,r=this.time+e,i=this._loopCount,a=n===xi;if(e===0)return i===-1?r:a&&(i&1)==1?t-r:r;if(n===2200){i===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(r>=t)r=t;else if(r<0)r=0;else{this.time=r;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=r,this._mixer.dispatchEvent({type:`finished`,action:this,direction:e<0?-1:1})}}else{if(i===-1&&(e>=0?(i=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),r>=t||r<0){let n=Math.floor(r/t);r-=t*n,i+=Math.abs(n);let o=this.repetitions-i;if(o<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,r=e>0?t:0,this.time=r,this._mixer.dispatchEvent({type:`finished`,action:this,direction:e>0?1:-1});else{if(o===1){let t=e<0;this._setEndings(t,!t,a)}else this._setEndings(!1,!1,a);this._loopCount=i,this.time=r,this._mixer.dispatchEvent({type:`loop`,action:this,loopDelta:n})}}else this.time=r;if(a&&(i&1)==1)return t-r}return r}_setEndings(e,t,n){let r=this._interpolantSettings;n?(r.endingStart=Ei,r.endingEnd=Ei):(r.endingStart=e?this.zeroSlopeAtStart?Ei:Ti:ea,r.endingEnd=t?this.zeroSlopeAtEnd?Ei:Ti:ea)}_scheduleFading(e,t,n){let r=this._mixer,i=r.time,a=this._weightInterpolant;a===null&&(a=r._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,s=a.sampleValues;return o[0]=i,s[0]=t,o[1]=i+e,s[1]=n,this}},wm=new Float32Array(1),Tm=class extends pa{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,r=e._clip.tracks,i=r.length,a=e._propertyBindings,o=e._interpolants,s=n.uuid,c=this._bindingsByRootAndName,l=c[s];l===void 0&&(l={},c[s]=l);for(let e=0;e!==i;++e){let i=r[e],c=i.name,u=l[c];if(u!==void 0)++u.referenceCount,a[e]=u;else{if((u=a[e])!==void 0){u._cacheIndex===null&&(++u.referenceCount,this._addInactiveBinding(u,s,c));continue}let r=t&&t._propertyBindings[e].binding.parsedPath;u=new pm(Sm.create(n,c,r),i.ValueTypeName,i.getValueSize()),++u.referenceCount,this._addInactiveBinding(u,s,c),a[e]=u}o[e].resultBuffer=u.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let t=(e._localRoot||this._root).uuid,n=e._clip.uuid,r=this._actionsByClip[n];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,n,t)}let t=e._propertyBindings;for(let e=0,n=t.length;e!==n;++e){let n=t[e];n.useCount++===0&&(this._lendBinding(n),n.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let e=0,n=t.length;e!==n;++e){let n=t[e];--n.useCount===0&&(n.restoreOriginalState(),this._takeBackBinding(n))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let r=this._actions,i=this._actionsByClip,a=i[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,i[t]=a;else{let t=a.knownActions;e._byClipCacheIndex=t.length,t.push(e)}e._cacheIndex=r.length,r.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],r=e._cacheIndex;n._cacheIndex=r,t[r]=n,t.pop(),e._cacheIndex=null;let i=e._clip.uuid,a=this._actionsByClip,o=a[i],s=o.knownActions,c=s[s.length-1],l=e._byClipCacheIndex;c._byClipCacheIndex=l,s[l]=c,s.pop(),e._byClipCacheIndex=null;let u=o.actionByRoot,d=(e._localRoot||this._root).uuid;delete u[d],s.length===0&&delete a[i],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let e=0,n=t.length;e!==n;++e){let n=t[e];--n.referenceCount===0&&this._removeInactiveBinding(n)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,r=this._nActiveActions++,i=t[r];e._cacheIndex=r,t[r]=e,i._cacheIndex=n,t[n]=i}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,r=--this._nActiveActions,i=t[r];e._cacheIndex=r,t[r]=e,i._cacheIndex=n,t[n]=i}_addInactiveBinding(e,t,n){let r=this._bindingsByRootAndName,i=this._bindings,a=r[t];a===void 0&&(a={},r[t]=a),a[n]=e,e._cacheIndex=i.length,i.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,r=n.rootNode.uuid,i=n.path,a=this._bindingsByRootAndName,o=a[r],s=t[t.length-1],c=e._cacheIndex;s._cacheIndex=c,t[c]=s,t.pop(),delete o[i],Object.keys(o).length===0&&delete a[r]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,r=this._nActiveBindings++,i=t[r];e._cacheIndex=r,t[r]=e,i._cacheIndex=n,t[n]=i}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,r=--this._nActiveBindings,i=t[r];e._cacheIndex=r,t[r]=e,i._cacheIndex=n,t[n]=i}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new hp(new Float32Array(2),new Float32Array(2),1,wm),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,r=--this._nActiveControlInterpolants,i=t[r];e.__cacheIndex=r,t[r]=e,i.__cacheIndex=n,t[n]=i}clipAction(e,t,n){let r=t||this._root,i=r.uuid,a=typeof e==`string`?Tp.findByName(r,e):e,o=a===null?e:a.uuid,s=this._actionsByClip[o],c=null;if(n===void 0&&(n=a===null?ta:a.blendMode),s!==void 0){let e=s.actionByRoot[i];if(e!==void 0&&e.blendMode===n)return e;c=s.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let l=new Cm(this,a,t,n);return this._bindAction(l,c),this._addInactiveAction(l,o,i),l}existingAction(e,t){let n=t||this._root,r=n.uuid,i=typeof e==`string`?Tp.findByName(n,e):e,a=i?i.uuid:e,o=this._actionsByClip[a];return o===void 0?null:o.actionByRoot[r]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,r=this.time+=e,i=Math.sign(e),a=this._accuIndex^=1;for(let o=0;o!==n;++o)t[o]._update(r,e,i,a);let o=this._bindings,s=this._nActiveBindings;for(let e=0;e!==s;++e)o[e].apply(a);return this}setTime(e){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,r=this._actionsByClip,i=r[n];if(i!==void 0){let e=i.knownActions;for(let n=0,r=e.length;n!==r;++n){let r=e[n];this._deactivateAction(r);let i=r._cacheIndex,a=t[t.length-1];r._cacheIndex=null,r._byClipCacheIndex=null,a._cacheIndex=i,t[i]=a,t.pop(),this._removeInactiveBindingsForAction(r)}delete r[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let e in n){let r=n[e].actionByRoot[t];r!==void 0&&(this._deactivateAction(r),this._removeInactiveAction(r))}let r=this._bindingsByRootAndName[t];if(r!==void 0)for(let e in r){let t=r[e];t.restoreOriginalState(),this._removeInactiveBinding(t)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}},Em=new Y,eh=class{constructor(e,t,n=0,r=1/0){this.ray=new Cs(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new sc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error(`THREE.Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return Em.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Em),this}intersectObject(e,t=!0,n=[]){return nh(e,this,n,t),n.sort(th),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)nh(e[r],this,n,t);return n.sort(th),n}};function th(e,t){return e.distance-t.distance}function nh(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)nh(r[e],t,n,!0)}}var rh=new K,ih=new Y,ah=new Y,oh=class extends ep{constructor(e){let t=sh(e),n=new ou,r=[],i=[];for(let e=0;e<t.length;e++){let n=t[e];n.parent&&n.parent.isBone&&(r.push(0,0,0),r.push(0,0,0),i.push(0,0,0),i.push(0,0,0))}n.setAttribute(`position`,new Tl(r,3)),n.setAttribute(`color`,new Tl(i,3));let a=new hf({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(n,a),this.isSkeletonHelper=!0,this.type=`SkeletonHelper`,this.root=e,this.bones=t,this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1;let o=new X(255),s=new X(65280);this.setColors(o,s)}updateMatrixWorld(e){let t=this.bones,n=this.geometry,r=n.getAttribute(`position`);ah.copy(this.root.matrixWorld).invert();for(let e=0,n=0;e<t.length;e++){let i=t[e];i.parent&&i.parent.isBone&&(ih.multiplyMatrices(ah,i.matrixWorld),rh.setFromMatrixPosition(ih),r.setXYZ(n,rh.x,rh.y,rh.z),ih.multiplyMatrices(ah,i.parent.matrixWorld),rh.setFromMatrixPosition(ih),r.setXYZ(n+1,rh.x,rh.y,rh.z),n+=2)}n.getAttribute(`position`).needsUpdate=!0,super.updateMatrixWorld(e)}setColors(e,t){let n=this.geometry.getAttribute(`color`);for(let r=0;r<n.count;r+=2)n.setXYZ(r,e.r,e.g,e.b),n.setXYZ(r+1,t.r,t.g,t.b);return n.needsUpdate=!0,this}dispose(){this.geometry.dispose(),this.material.dispose()}};function sh(e){let t=[];e.isBone===!0&&t.push(e);for(let n=0;n<e.children.length;n++)t.push(...sh(e.children[n]));return t}function ch(e,t,n,r){let i=lh(r);switch(n){case ar:return e*t;case ur:case dr:return e*t/i.components*i.byteLength;case fr:case pr:return e*t*2/i.components*i.byteLength;case or:return e*t*3/i.components*i.byteLength;case sr:case mr:return e*t*4/i.components*i.byteLength;case hr:case gr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case _r:case vr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case br:case Sr:return Math.max(e,16)*Math.max(t,8)/4;case yr:case xr:return Math.max(e,8)*Math.max(t,8)/2;case Cr:case wr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Tr:case Er:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ei:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case ti:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case ni:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ri:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ii:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case ai:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case oi:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case si:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ci:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case li:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case ui:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case di:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case fi:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case pi:case mi:case hi:return Math.ceil(e/4)*Math.ceil(t/4)*16;case gi:case _i:return Math.ceil(e/4)*Math.ceil(t/4)*8;case vi:case yi:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function lh(e){switch(e){case bn:case xn:return{byteLength:1,components:1};case Cn:case Sn:case er:return{byteLength:2,components:1};case tr:case nr:return{byteLength:2,components:4};case Tn:case wn:case En:return{byteLength:4,components:1};case rr:case ir:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}function uh(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function dh(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var Z={alphahash_fragment:`
#ifdef USE_ALPHAHASH

	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;

#endif
`,alphahash_pars_fragment:`
#ifdef USE_ALPHAHASH

	/**
	 * See: https://casual-effects.com/research/Wyman2017Hashed/index.html
	 */

	const float ALPHA_HASH_SCALE = 0.05; // Derived from trials only, and may be changed.

	float hash2D( vec2 value ) {

		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );

	}

	float hash3D( vec3 value ) {

		return hash2D( vec2( hash2D( value.xy ), value.z ) );

	}

	float getAlphaHashThreshold( vec3 position ) {

		// Find the discretized derivatives of our coordinates
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );

		// Find two nearest log-discretized noise scales
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);

		// Compute alpha thresholds at our two noise scales
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);

		// Factor to interpolate lerp with
		float lerpFactor = fract( log2( pixScale ) );

		// Interpolate alpha threshold from noise at two scales
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;

		// Pass into CDF to compute uniformly distrib threshold
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);

		// Find our final, uniformly distributed alpha threshold (ατ)
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;

		// Avoids ατ == 0. Could also do ατ =1-ατ
		return clamp( threshold , 1.0e-6, 1.0 );

	}

#endif
`,alphamap_fragment:`
#ifdef USE_ALPHAMAP

	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;

#endif
`,alphamap_pars_fragment:`
#ifdef USE_ALPHAMAP

	uniform sampler2D alphaMap;

#endif
`,alphatest_fragment:`
#ifdef USE_ALPHATEST

	#ifdef ALPHA_TO_COVERAGE

	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;

	#else

	if ( diffuseColor.a < alphaTest ) discard;

	#endif

#endif
`,alphatest_pars_fragment:`
#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif
`,aomap_fragment:`
#ifdef USE_AOMAP

	// reads channel R, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;

	reflectedLight.indirectDiffuse *= ambientOcclusion;

	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif

	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif

	#if defined( USE_ENVMAP ) && defined( STANDARD )

		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );

		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );

	#endif

#endif
`,aomap_pars_fragment:`
#ifdef USE_AOMAP

	uniform sampler2D aoMap;
	uniform float aoMapIntensity;

#endif
`,batching_pars_vertex:`
#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif

	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {

		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );

	}

	float getIndirectIndex( const in int i ) {

		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );

	}

#endif

#ifdef USE_BATCHING_COLOR

	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {

		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;

	}

#endif
`,batching_vertex:`
#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif
`,begin_vertex:`
vec3 transformed = vec3( position );

#ifdef USE_ALPHAHASH

	vPosition = vec3( position );

#endif
`,beginnormal_vertex:`
vec3 objectNormal = vec3( normal );

#ifdef USE_TANGENT

	vec3 objectTangent = vec3( tangent.xyz );

#endif
`,bsdfs:`

float G_BlinnPhong_Implicit( /* const in float dotNL, const in float dotNV */ ) {

	// geometry term is (n dot l)(n dot v) / 4(n dot l)(n dot v)
	return 0.25;

}

float D_BlinnPhong( const in float shininess, const in float dotNH ) {

	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );

}

vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {

	vec3 halfDir = normalize( lightDir + viewDir );

	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );

	vec3 F = F_Schlick( specularColor, 1.0, dotVH );

	float G = G_BlinnPhong_Implicit( /* dotNL, dotNV */ );

	float D = D_BlinnPhong( shininess, dotNH );

	return F * ( G * D );

} // validated

`,iridescence_fragment:`

#ifdef USE_IRIDESCENCE

	// XYZ to linear-sRGB color space
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);

	// Assume air interface for top
	// Note: We don't handle the case fresnel0 == 1
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {

		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );

	}

	// Conversion FO/IOR
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {

		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );

	}

	// ior is a value between 1.0 and 3.0. 1.0 is air interface
	float IorToFresnel0( float transmittedIor, float incidentIor ) {

		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));

	}

	// Fresnel equations for dielectric/dielectric interfaces.
	// Ref: https://belcour.github.io/blog/research/2017/05/01/brdf-thin-film.html
	// Evaluation XYZ sensitivity curves in Fourier space
	vec3 evalSensitivity( float OPD, vec3 shift ) {

		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );

		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;

		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;

	}

	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {

		vec3 I;

		// Force iridescenceIOR -> outsideIOR when thinFilmThickness -> 0.0
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		// Evaluate the cosTheta on the base layer (Snell law)
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );

		// Handle TIR:
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {

			return vec3( 1.0 );

		}

		float cosTheta2 = sqrt( cosTheta2Sq );

		// First interface
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;

		// Second interface
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) ); // guard against 1.0
		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;

		// Phase shift
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;

		// Compound terms
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );

		// Reflectance term for m = 0 (DC term amplitude)
		vec3 C0 = R12 + Rs;
		I = C0;

		// Reflectance term for m > 0 (pairs of diracs)
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {

			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;

		}

		// Since out of gamut colors might be produced, negative color values are clamped to 0.
		return max( I, vec3( 0.0 ) );

	}

#endif

`,bumpmap_pars_fragment:`
#ifdef USE_BUMPMAP

	uniform sampler2D bumpMap;
	uniform float bumpScale;

	// Bump Mapping Unparametrized Surfaces on the GPU by Morten S. Mikkelsen
	// https://mmikk.github.io/papers3d/mm_sfgrad_bump.pdf

	// Evaluate the derivative of the height w.r.t. screen-space using forward differencing (listing 2)

	vec2 dHdxy_fwd() {

		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );

		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;

		return vec2( dBx, dBy );

	}

	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {

		// normalize is done to ensure that the bump map looks the same regardless of the texture's scale
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm; // normalized

		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );

		float fDet = dot( vSigmaX, R1 ) * faceDirection;

		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );

	}

#endif
`,clipping_planes_fragment:`
#if NUM_CLIPPING_PLANES > 0

	vec4 plane;

	#ifdef ALPHA_TO_COVERAGE

		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;

		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {

			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );

			if ( clipOpacity == 0.0 ) discard;

		}
		#pragma unroll_loop_end

		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES

			float unionClipOpacity = 1.0;

			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {

				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );

			}
			#pragma unroll_loop_end

			clipOpacity *= 1.0 - unionClipOpacity;

		#endif

		diffuseColor.a *= clipOpacity;

		if ( diffuseColor.a == 0.0 ) discard;

	#else

		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {

			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;

		}
		#pragma unroll_loop_end

		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES

			bool clipped = true;

			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {

				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;

			}
			#pragma unroll_loop_end

			if ( clipped ) discard;

		#endif

	#endif

#endif
`,clipping_planes_pars_fragment:`
#if NUM_CLIPPING_PLANES > 0

	varying vec3 vClipPosition;

	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];

#endif
`,clipping_planes_pars_vertex:`
#if NUM_CLIPPING_PLANES > 0

	varying vec3 vClipPosition;

#endif
`,clipping_planes_vertex:`
#if NUM_CLIPPING_PLANES > 0

	vClipPosition = - mvPosition.xyz;

#endif
`,color_fragment:`
#if defined( USE_COLOR_ALPHA )

	diffuseColor *= vColor;

#elif defined( USE_COLOR )

	diffuseColor.rgb *= vColor;

#endif
`,color_pars_fragment:`
#if defined( USE_COLOR_ALPHA )

	varying vec4 vColor;

#elif defined( USE_COLOR )

	varying vec3 vColor;

#endif
`,color_pars_vertex:`
#if defined( USE_COLOR_ALPHA )

	varying vec4 vColor;

#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )

	varying vec3 vColor;

#endif
`,color_vertex:`
#if defined( USE_COLOR_ALPHA )

	vColor = vec4( 1.0 );

#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )

	vColor = vec3( 1.0 );

#endif

#ifdef USE_COLOR

	vColor *= color;

#endif

#ifdef USE_INSTANCING_COLOR

	vColor.xyz *= instanceColor.xyz;

#endif

#ifdef USE_BATCHING_COLOR

	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );

	vColor.xyz *= batchingColor.xyz;

#endif
`,common:`
#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6

#ifndef saturate
// <tonemapping_pars_fragment> may have defined saturate() already
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )

float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }

// expects values in the range of [0,1]x[0,1], returns values in the [0,1] range.
// do not collapse into a single function per: http://byteblacksmith.com/improvements-to-the-canonical-one-liner-glsl-rand-for-opengl-es-2-0/
highp float rand( const in vec2 uv ) {

	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );

	return fract( sin( sn ) * c );

}

#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif

struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};

struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};

#ifdef USE_ALPHAHASH

	varying vec3 vPosition;

#endif

vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

}

vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {

	// dir can be either a direction vector or a normal vector
	// upper-left 3x3 of matrix is assumed to be orthogonal

	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );

}

mat3 transposeMat3( const in mat3 m ) {

	mat3 tmp;

	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );

	return tmp;

}

bool isPerspectiveMatrix( mat4 m ) {

	return m[ 2 ][ 3 ] == - 1.0;

}

vec2 equirectUv( in vec3 dir ) {

	// dir is assumed to be unit length

	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;

	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;

	return vec2( u, v );

}

vec3 BRDF_Lambert( const in vec3 diffuseColor ) {

	return RECIPROCAL_PI * diffuseColor;

} // validated

vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {

	// Original approximation by Christophe Schlick '94
	// float fresnel = pow( 1.0 - dotVH, 5.0 );

	// Optimized variant (presented by Epic at SIGGRAPH '13)
	// https://cdn2.unrealengine.com/Resources/files/2013SiggraphPresentationsNotes-26915738.pdf
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );

	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );

} // validated

float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {

	// Original approximation by Christophe Schlick '94
	// float fresnel = pow( 1.0 - dotVH, 5.0 );

	// Optimized variant (presented by Epic at SIGGRAPH '13)
	// https://cdn2.unrealengine.com/Resources/files/2013SiggraphPresentationsNotes-26915738.pdf
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );

	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );

} // validated
`,cube_uv_reflection_fragment:`
#ifdef ENVMAP_TYPE_CUBE_UV

	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0

	// These shader functions convert between the UV coordinates of a single face of
	// a cubemap, the 0-5 integer index of a cube face, and the direction vector for
	// sampling a textureCube (not generally normalized ).

	float getFace( vec3 direction ) {

		vec3 absDirection = abs( direction );

		float face = - 1.0;

		if ( absDirection.x > absDirection.z ) {

			if ( absDirection.x > absDirection.y )

				face = direction.x > 0.0 ? 0.0 : 3.0;

			else

				face = direction.y > 0.0 ? 1.0 : 4.0;

		} else {

			if ( absDirection.z > absDirection.y )

				face = direction.z > 0.0 ? 2.0 : 5.0;

			else

				face = direction.y > 0.0 ? 1.0 : 4.0;

		}

		return face;

	}

	// RH coordinate system; PMREM face-indexing convention
	vec2 getUV( vec3 direction, float face ) {

		vec2 uv;

		if ( face == 0.0 ) {

			uv = vec2( direction.z, direction.y ) / abs( direction.x ); // pos x

		} else if ( face == 1.0 ) {

			uv = vec2( - direction.x, - direction.z ) / abs( direction.y ); // pos y

		} else if ( face == 2.0 ) {

			uv = vec2( - direction.x, direction.y ) / abs( direction.z ); // pos z

		} else if ( face == 3.0 ) {

			uv = vec2( - direction.z, direction.y ) / abs( direction.x ); // neg x

		} else if ( face == 4.0 ) {

			uv = vec2( - direction.x, direction.z ) / abs( direction.y ); // neg y

		} else {

			uv = vec2( direction.x, direction.y ) / abs( direction.z ); // neg z

		}

		return 0.5 * ( uv + 1.0 );

	}

	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {

		float face = getFace( direction );

		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );

		mipInt = max( mipInt, cubeUV_minMipLevel );

		float faceSize = exp2( mipInt );

		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0; // #25071

		if ( face > 2.0 ) {

			uv.y += faceSize;

			face -= 3.0;

		}

		uv.x += face * faceSize;

		uv.x += filterInt * 3.0 * cubeUV_minTileSize;

		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );

		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;

		#ifdef texture2DGradEXT

			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb; // disable anisotropic filtering

		#else

			return texture2D( envMap, uv ).rgb;

		#endif

	}

	// These defines must match with PMREMGenerator

	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0

	float roughnessToMip( float roughness ) {

		float mip = 0.0;

		if ( roughness >= cubeUV_r1 ) {

			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;

		} else if ( roughness >= cubeUV_r4 ) {

			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;

		} else if ( roughness >= cubeUV_r5 ) {

			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;

		} else if ( roughness >= cubeUV_r6 ) {

			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;

		} else {

			mip = - 2.0 * log2( 1.16 * roughness ); // 1.16 = 1.79^0.25
		}

		return mip;

	}

	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {

		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );

		float mipF = fract( mip );

		float mipInt = floor( mip );

		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );

		if ( mipF == 0.0 ) {

			return vec4( color0, 1.0 );

		} else {

			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );

			return vec4( mix( color0, color1, mipF ), 1.0 );

		}

	}

#endif
`,defaultnormal_vertex:`

vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT

	vec3 transformedTangent = objectTangent;

#endif

#ifdef USE_BATCHING

	// this is in lieu of a per-instance normal-matrix
	// shear transforms in the instance matrix are not supported

	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;

	#ifdef USE_TANGENT

		transformedTangent = bm * transformedTangent;

	#endif

#endif

#ifdef USE_INSTANCING

	// this is in lieu of a per-instance normal-matrix
	// shear transforms in the instance matrix are not supported

	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;

	#ifdef USE_TANGENT

		transformedTangent = im * transformedTangent;

	#endif

#endif

transformedNormal = normalMatrix * transformedNormal;

#ifdef FLIP_SIDED

	transformedNormal = - transformedNormal;

#endif

#ifdef USE_TANGENT

	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;

	#ifdef FLIP_SIDED

		transformedTangent = - transformedTangent;

	#endif

#endif
`,displacementmap_pars_vertex:`
#ifdef USE_DISPLACEMENTMAP

	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;

#endif
`,displacementmap_vertex:`
#ifdef USE_DISPLACEMENTMAP

	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );

#endif
`,emissivemap_fragment:`
#ifdef USE_EMISSIVEMAP

	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );

	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE

		// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures (#26516)

		emissiveColor = sRGBTransferEOTF( emissiveColor );

	#endif

	totalEmissiveRadiance *= emissiveColor.rgb;

#endif
`,emissivemap_pars_fragment:`
#ifdef USE_EMISSIVEMAP

	uniform sampler2D emissiveMap;

#endif
`,colorspace_fragment:`
gl_FragColor = linearToOutputTexel( gl_FragColor );
`,colorspace_pars_fragment:`

vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}

vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}

vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}

`,envmap_fragment:`
#ifdef USE_ENVMAP

	#ifdef ENV_WORLDPOS

		vec3 cameraToFrag;

		if ( isOrthographic ) {

			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );

		} else {

			cameraToFrag = normalize( vWorldPosition - cameraPosition );

		}

		// Transforming Normal Vectors with the Inverse Transformation
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );

		#ifdef ENVMAP_MODE_REFLECTION

			vec3 reflectVec = reflect( cameraToFrag, worldNormal );

		#else

			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );

		#endif

	#else

		vec3 reflectVec = vReflect;

	#endif

	#ifdef ENVMAP_TYPE_CUBE

		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );

	#else

		vec4 envColor = vec4( 0.0 );

	#endif

	#ifdef ENVMAP_BLENDING_MULTIPLY

		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );

	#elif defined( ENVMAP_BLENDING_MIX )

		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );

	#elif defined( ENVMAP_BLENDING_ADD )

		outgoingLight += envColor.xyz * specularStrength * reflectivity;

	#endif

#endif
`,envmap_common_pars_fragment:`
#ifdef USE_ENVMAP

	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;

	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif
`,envmap_pars_fragment:`
#ifdef USE_ENVMAP

	uniform float reflectivity;

	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )

		#define ENV_WORLDPOS

	#endif

	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif

#endif
`,envmap_pars_vertex:`
#ifdef USE_ENVMAP

	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )

		#define ENV_WORLDPOS

	#endif

	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;

	#else

		varying vec3 vReflect;
		uniform float refractionRatio;

	#endif

#endif
`,envmap_physical_pars_fragment:`
#ifdef USE_ENVMAP

	vec3 getIBLIrradiance( const in vec3 normal ) {

		#ifdef ENVMAP_TYPE_CUBE_UV

			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );

			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );

			return PI * envMapColor.rgb * envMapIntensity;

		#else

			return vec3( 0.0 );

		#endif

	}

	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {

		#ifdef ENVMAP_TYPE_CUBE_UV

			vec3 reflectVec = reflect( - viewDir, normal );

			// Mixing the reflection with the normal is more accurate and keeps rough objects from gathering light from behind their tangent plane.
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );

			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );

			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );

			return envMapColor.rgb * envMapIntensity;

		#else

			return vec3( 0.0 );

		#endif

	}

	#ifdef USE_ANISOTROPY

		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {

			#ifdef ENVMAP_TYPE_CUBE_UV

			  // https://google.github.io/filament/Filament.md.html#lighting/imagebasedlights/anisotropy
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );

				return getIBLRadiance( viewDir, bentNormal, roughness );

			#else

				return vec3( 0.0 );

			#endif

		}

	#endif

#endif
`,envmap_vertex:`
#ifdef USE_ENVMAP

	#ifdef ENV_WORLDPOS

		vWorldPosition = worldPosition.xyz;

	#else

		vec3 cameraToVertex;

		if ( isOrthographic ) {

			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );

		} else {

			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );

		}

		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );

		#ifdef ENVMAP_MODE_REFLECTION

			vReflect = reflect( cameraToVertex, worldNormal );

		#else

			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );

		#endif

	#endif

#endif
`,fog_vertex:`
#ifdef USE_FOG

	vFogDepth = - mvPosition.z;

#endif
`,fog_pars_vertex:`
#ifdef USE_FOG

	varying float vFogDepth;

#endif
`,fog_fragment:`
#ifdef USE_FOG

	#ifdef FOG_EXP2

		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );

	#else

		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );

	#endif

	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );

#endif
`,fog_pars_fragment:`
#ifdef USE_FOG

	uniform vec3 fogColor;
	varying float vFogDepth;

	#ifdef FOG_EXP2

		uniform float fogDensity;

	#else

		uniform float fogNear;
		uniform float fogFar;

	#endif

#endif
`,gradientmap_pars_fragment:`

#ifdef USE_GRADIENTMAP

	uniform sampler2D gradientMap;

#endif

vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {

	// dotNL will be from -1.0 to 1.0
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );

	#ifdef USE_GRADIENTMAP

		return vec3( texture2D( gradientMap, coord ).r );

	#else

		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );

	#endif

}
`,lightmap_pars_fragment:`
#ifdef USE_LIGHTMAP

	uniform sampler2D lightMap;
	uniform float lightMapIntensity;

#endif
`,lights_lambert_fragment:`
LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;
`,lights_lambert_pars_fragment:`
varying vec3 vViewPosition;

struct LambertMaterial {

	vec3 diffuseColor;
	float specularStrength;

};

void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;

	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert
`,lights_pars_begin:`
uniform bool receiveShadow;
uniform vec3 ambientLightColor;

#if defined( USE_LIGHT_PROBES )

	uniform vec3 lightProbe[ 9 ];

#endif

// get the irradiance (radiance convolved with cosine lobe) at the point 'normal' on the unit sphere
// source: https://graphics.stanford.edu/papers/envmap/envmap.pdf
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {

	// normal is assumed to have unit length

	float x = normal.x, y = normal.y, z = normal.z;

	// band 0
	vec3 result = shCoefficients[ 0 ] * 0.886227;

	// band 1
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;

	// band 2
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );

	return result;

}

vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {

	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );

	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );

	return irradiance;

}

vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {

	vec3 irradiance = ambientLightColor;

	return irradiance;

}

float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {

	// based upon Frostbite 3 Moving to Physically-based Rendering
	// page 32, equation 26: E[window1]
	// https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );

	if ( cutoffDistance > 0.0 ) {

		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );

	}

	return distanceFalloff;

}

float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {

	return smoothstep( coneCosine, penumbraCosine, angleCosine );

}

#if NUM_DIR_LIGHTS > 0

	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};

	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];

	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {

		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;

	}

#endif


#if NUM_POINT_LIGHTS > 0

	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};

	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];

	// light is an out parameter as having it as a return value caused compiler errors on some devices
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {

		vec3 lVector = pointLight.position - geometryPosition;

		light.direction = normalize( lVector );

		float lightDistance = length( lVector );

		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );

	}

#endif


#if NUM_SPOT_LIGHTS > 0

	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};

	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];

	// light is an out parameter as having it as a return value caused compiler errors on some devices
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {

		vec3 lVector = spotLight.position - geometryPosition;

		light.direction = normalize( lVector );

		float angleCos = dot( light.direction, spotLight.direction );

		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );

		if ( spotAttenuation > 0.0 ) {

			float lightDistance = length( lVector );

			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );

		} else {

			light.color = vec3( 0.0 );
			light.visible = false;

		}

	}

#endif


#if NUM_RECT_AREA_LIGHTS > 0

	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};

	// Pre-computed values of LinearTransformedCosine approximation of BRDF
	// BRDF approximation Texture is 64x64
	uniform sampler2D ltc_1; // RGBA Float
	uniform sampler2D ltc_2; // RGBA Float

	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];

#endif


#if NUM_HEMI_LIGHTS > 0

	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};

	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];

	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {

		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;

		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );

		return irradiance;

	}

#endif
`,lights_toon_fragment:`
ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;
`,lights_toon_pars_fragment:`
varying vec3 vViewPosition;

struct ToonMaterial {

	vec3 diffuseColor;

};

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {

	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;

	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon
`,lights_phong_fragment:`
BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;
`,lights_phong_pars_fragment:`
varying vec3 vViewPosition;

struct BlinnPhongMaterial {

	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;

};

void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;

	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;

}

void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong
`,lights_physical_fragment:`
PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );

vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );

material.roughness = max( roughnessFactor, 0.0525 );// 0.0525 corresponds to the base mip of a 256 cubemap.
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );

#ifdef IOR

	material.ior = ior;

	#ifdef USE_SPECULAR

		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;

		#ifdef USE_SPECULAR_COLORMAP

			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;

		#endif

		#ifdef USE_SPECULAR_INTENSITYMAP

			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;

		#endif

		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );

	#else

		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;

	#endif

	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );

#else

	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;

#endif

#ifdef USE_CLEARCOAT

	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;

	#ifdef USE_CLEARCOATMAP

		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;

	#endif

	#ifdef USE_CLEARCOAT_ROUGHNESSMAP

		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;

	#endif

	material.clearcoat = saturate( material.clearcoat ); // Burley clearcoat model
	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );

#endif

#ifdef USE_DISPERSION

	material.dispersion = dispersion;

#endif

#ifdef USE_IRIDESCENCE

	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;

	#ifdef USE_IRIDESCENCEMAP

		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;

	#endif

	#ifdef USE_IRIDESCENCE_THICKNESSMAP

		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;

	#else

		material.iridescenceThickness = iridescenceThicknessMaximum;

	#endif

#endif

#ifdef USE_SHEEN

	material.sheenColor = sheenColor;

	#ifdef USE_SHEEN_COLORMAP

		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;

	#endif

	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );

	#ifdef USE_SHEEN_ROUGHNESSMAP

		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;

	#endif

#endif

#ifdef USE_ANISOTROPY

	#ifdef USE_ANISOTROPYMAP

		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;

	#else

		vec2 anisotropyV = anisotropyVector;

	#endif

	material.anisotropy = length( anisotropyV );

	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}

	// Roughness along the anisotropy bitangent is the material roughness, while the tangent roughness increases with anisotropy.
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );

	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;

#endif
`,lights_physical_pars_fragment:`

struct PhysicalMaterial {

	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;

	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif

	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif

	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif

	#ifdef IOR
		float ior;
	#endif

	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif

	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif

};

// temporary
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );

vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );

    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}

// Moving Frostbite to Physically Based Rendering 3.0 - page 12, listing 2
// https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {

	float a2 = pow2( alpha );

	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );

	return 0.5 / max( gv + gl, EPSILON );

}

// Microfacet Models for Refraction through Rough Surfaces - equation (33)
// http://graphicrants.blogspot.com/2013/08/specular-brdf-reference.html
// alpha is "roughness squared" in Disney’s reparameterization
float D_GGX( const in float alpha, const in float dotNH ) {

	float a2 = pow2( alpha );

	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0; // avoid alpha = 0 with dotNH = 1

	return RECIPROCAL_PI * a2 / pow2( denom );

}

// https://google.github.io/filament/Filament.md.html#materialsystem/anisotropicmodel/anisotropicspecularbrdf
#ifdef USE_ANISOTROPY

	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {

		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );

		return saturate(v);

	}

	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {

		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;

		return RECIPROCAL_PI * a2 * pow2 ( w2 );

	}

#endif

#ifdef USE_CLEARCOAT

	// GGX Distribution, Schlick Fresnel, GGX_SmithCorrelated Visibility
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {

		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;

		float alpha = pow2( roughness ); // UE4's roughness

		vec3 halfDir = normalize( lightDir + viewDir );

		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );

		vec3 F = F_Schlick( f0, f90, dotVH );

		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );

		float D = D_GGX( alpha, dotNH );

		return F * ( V * D );

	}

#endif

vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {

	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;

	float alpha = pow2( roughness ); // UE4's roughness

	vec3 halfDir = normalize( lightDir + viewDir );

	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );

	vec3 F = F_Schlick( f0, f90, dotVH );

	#ifdef USE_IRIDESCENCE

		F = mix( F, material.iridescenceFresnel, material.iridescence );

	#endif

	#ifdef USE_ANISOTROPY

		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );

		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );

		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );

	#else

		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );

		float D = D_GGX( alpha, dotNH );

	#endif

	return F * ( V * D );

}

// Rect Area Light

// Real-Time Polygonal-Light Shading with Linearly Transformed Cosines
// by Eric Heitz, Jonathan Dupuy, Stephen Hill and David Neubelt
// code: https://github.com/selfshadow/ltc_code/

vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {

	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;

	float dotNV = saturate( dot( N, V ) );

	// texture parameterized by sqrt( GGX alpha ) and sqrt( 1 - cos( theta ) )
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );

	uv = uv * LUT_SCALE + LUT_BIAS;

	return uv;

}

float LTC_ClippedSphereFormFactor( const in vec3 f ) {

	// Real-Time Area Lighting: a Journey from Research to Production (p.102)
	// An approximation of the form factor of a horizon-clipped rectangle.

	float l = length( f );

	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );

}

vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {

	float x = dot( v1, v2 );

	float y = abs( x );

	// rational polynomial approximation to theta / sin( theta ) / 2PI
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;

	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;

	return cross( v1, v2 ) * theta_sintheta;

}

vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {

	// bail if point is on back side of plane of light
	// assumes ccw winding order of light vertices
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );

	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );

	// construct orthonormal basis around N
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 ); // negated from paper; possibly due to a different handedness of world coordinate system

	// compute transform
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );

	// transform rect
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );

	// project rect onto sphere
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );

	// calculate vector form factor
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );

	// adjust for horizon clipping
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );

/*
	// alternate method of adjusting for horizon clipping (see reference)
	// refactoring required
	float len = length( vectorFormFactor );
	float z = vectorFormFactor.z / len;

	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;

	// tabulated horizon-clipped sphere, apparently...
	vec2 uv = vec2( z * 0.5 + 0.5, len );
	uv = uv * LUT_SCALE + LUT_BIAS;

	float scale = texture2D( ltc_2, uv ).w;

	float result = len * scale;
*/

	return vec3( result );

}

// End Rect Area Light

#if defined( USE_SHEEN )

// https://github.com/google/filament/blob/master/shaders/src/brdf.fs
float D_Charlie( float roughness, float dotNH ) {

	float alpha = pow2( roughness );

	// Estevez and Kulla 2017, "Production Friendly Microfacet Sheen BRDF"
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 ); // 2^(-14/2), so sin2h^2 > 0 in fp16

	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );

}

// https://github.com/google/filament/blob/master/shaders/src/brdf.fs
float V_Neubelt( float dotNV, float dotNL ) {

	// Neubelt and Pettineo 2013, "Crafting a Next-gen Material Pipeline for The Order: 1886"
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );

}

vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {

	vec3 halfDir = normalize( lightDir + viewDir );

	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );

	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );

	return sheenColor * ( D * V );

}

#endif

// This is a curve-fit approximation to the "Charlie sheen" BRDF integrated over the hemisphere from
// Estevez and Kulla 2017, "Production Friendly Microfacet Sheen BRDF". The analysis can be found
// in the Sheen section of https://drive.google.com/file/d/1T0D1VSyR4AllqIJTQAraEIzjlb5h4FKH/view?usp=sharing
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {

	float dotNV = saturate( dot( normal, viewDir ) );

	float r2 = roughness * roughness;

	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;

	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;

	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );

	return saturate( DG * RECIPROCAL_PI );

}

// Analytical approximation of the DFG LUT, one half of the
// split-sum approximation used in indirect specular lighting.
// via 'environmentBRDF' from "Physically Based Shading on Mobile"
// https://www.unrealengine.com/blog/physically-based-shading-on-mobile
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {

	float dotNV = saturate( dot( normal, viewDir ) );

	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );

	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );

	vec4 r = roughness * c0 + c1;

	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;

	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;

	return fab;

}

vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {

	vec2 fab = DFGApprox( normal, viewDir, roughness );

	return specularColor * fab.x + specularF90 * fab.y;

}

// Fdez-Agüera's "Multiple-Scattering Microfacet Model for Real-Time Image Based Lighting"
// Approximates multiscattering in order to preserve energy.
// http://www.jcgt.org/published/0008/01/03/
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif

	vec2 fab = DFGApprox( normal, viewDir, roughness );

	#ifdef USE_IRIDESCENCE

		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );

	#else

		vec3 Fr = specularColor;

	#endif

	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;

	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;

	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619; // 1/21
	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );

	singleScatter += FssEss;
	multiScatter += Fms * Ems;

}

#if NUM_RECT_AREA_LIGHTS > 0

	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;

		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight; // counterclockwise; light shines in local neg z direction
		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;

		vec2 uv = LTC_Uv( normal, viewDir, roughness );

		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );

		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);

		// LTC Fresnel Approximation by Stephen Hill
		// http://blog.selfshadow.com/publications/s2016-advances/s2016_ltc_fresnel.pdf
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );

		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );

		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );

	}

#endif

void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );

	vec3 irradiance = dotNL * directLight.color;

	#ifdef USE_CLEARCOAT

		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );

		vec3 ccIrradiance = dotNLcc * directLight.color;

		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );

	#endif

	#ifdef USE_SHEEN

		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );

	#endif

	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );

	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}

void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {

	#ifdef USE_CLEARCOAT

		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );

	#endif

	#ifdef USE_SHEEN

		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );

	#endif

	// Both indirect specular and indirect diffuse light accumulate here

	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;

	#ifdef USE_IRIDESCENCE

		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );

	#else

		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );

	#endif

	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );

	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;

	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;

}

#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical

// ref: https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {

	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );

}
`,lights_fragment_begin:`
/**
 * This is a template that can be used to light a material, it uses pluggable
 * RenderEquations (RE)for specific lighting scenarios.
 *
 * Instructions for use:
 * - Ensure that both RE_Direct, RE_IndirectDiffuse and RE_IndirectSpecular are defined
 * - Create a material parameter that is to be passed as the third parameter to your lighting functions.
 *
 * TODO:
 * - Add area light support.
 * - Add sphere light support.
 * - Add diffuse light probe (irradiance cubemap) support.
 */

vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

vec3 geometryClearcoatNormal = vec3( 0.0 );

#ifdef USE_CLEARCOAT

	geometryClearcoatNormal = clearcoatNormal;

#endif

#ifdef USE_IRIDESCENCE

	float dotNVi = saturate( dot( normal, geometryViewDir ) );

	if ( material.iridescenceThickness == 0.0 ) {

		material.iridescence = 0.0;

	} else {

		material.iridescence = saturate( material.iridescence );

	}

	if ( material.iridescence > 0.0 ) {

		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );

		// Iridescence F0 approximation
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );

	}

#endif

IncidentLight directLight;

#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )

	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

		pointLight = pointLights[ i ];

		getPointLightInfo( pointLight, geometryPosition, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )

	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;

	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

		spotLight = spotLights[ i ];

		getSpotLightInfo( spotLight, geometryPosition, directLight );

		// spot lights are ordered [shadows with maps, shadows without maps, maps without shadows, none]
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif

		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif

		#undef SPOT_LIGHT_MAP_INDEX

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )

	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

		directionalLight = directionalLights[ i ];

		getDirectionalLightInfo( directionalLight, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )

	RectAreaLight rectAreaLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if defined( RE_IndirectDiffuse )

	vec3 iblIrradiance = vec3( 0.0 );

	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

	#if defined( USE_LIGHT_PROBES )

		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );

	#endif

	#if ( NUM_HEMI_LIGHTS > 0 )

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );

		}
		#pragma unroll_loop_end

	#endif

#endif

#if defined( RE_IndirectSpecular )

	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );

#endif
`,lights_fragment_maps:`
#if defined( RE_IndirectDiffuse )

	#ifdef USE_LIGHTMAP

		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;

		irradiance += lightMapIrradiance;

	#endif

	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )

		iblIrradiance += getIBLIrradiance( geometryNormal );

	#endif

#endif

#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )

	#ifdef USE_ANISOTROPY

		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );

	#else

		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );

	#endif

	#ifdef USE_CLEARCOAT

		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );

	#endif

#endif
`,lights_fragment_end:`
#if defined( RE_IndirectDiffuse )

	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

#endif

#if defined( RE_IndirectSpecular )

	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

#endif
`,logdepthbuf_fragment:`
#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )

	// Doing a strict comparison with == 1.0 can cause noise artifacts
	// on some platforms. See issue #17623.
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;

#endif
`,logdepthbuf_pars_fragment:`
#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )

	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;

#endif
`,logdepthbuf_pars_vertex:`
#ifdef USE_LOGARITHMIC_DEPTH_BUFFER

	varying float vFragDepth;
	varying float vIsPerspective;

#endif
`,logdepthbuf_vertex:`
#ifdef USE_LOGARITHMIC_DEPTH_BUFFER

	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );

#endif
`,map_fragment:`
#ifdef USE_MAP

	vec4 sampledDiffuseColor = texture2D( map, vMapUv );

	#ifdef DECODE_VIDEO_TEXTURE

		// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures (#26516)

		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );

	#endif

	diffuseColor *= sampledDiffuseColor;

#endif
`,map_pars_fragment:`
#ifdef USE_MAP

	uniform sampler2D map;

#endif
`,map_particle_fragment:`
#if defined( USE_MAP ) || defined( USE_ALPHAMAP )

	#if defined( USE_POINTS_UV )

		vec2 uv = vUv;

	#else

		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;

	#endif

#endif

#ifdef USE_MAP

	diffuseColor *= texture2D( map, uv );

#endif

#ifdef USE_ALPHAMAP

	diffuseColor.a *= texture2D( alphaMap, uv ).g;

#endif
`,map_particle_pars_fragment:`
#if defined( USE_POINTS_UV )

	varying vec2 vUv;

#else

	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )

		uniform mat3 uvTransform;

	#endif

#endif

#ifdef USE_MAP

	uniform sampler2D map;

#endif

#ifdef USE_ALPHAMAP

	uniform sampler2D alphaMap;

#endif
`,metalnessmap_fragment:`
float metalnessFactor = metalness;

#ifdef USE_METALNESSMAP

	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );

	// reads channel B, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	metalnessFactor *= texelMetalness.b;

#endif
`,metalnessmap_pars_fragment:`
#ifdef USE_METALNESSMAP

	uniform sampler2D metalnessMap;

#endif
`,morphinstance_vertex:`
#ifdef USE_INSTANCING_MORPH

	float morphTargetInfluences[ MORPHTARGETS_COUNT ];

	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;

	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {

		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;

	}
#endif
`,morphcolor_vertex:`
#if defined( USE_MORPHCOLORS )

	// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:
	// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in normal = sum((target - base) * influence)
	// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting
	vColor *= morphTargetBaseInfluence;

	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {

		#if defined( USE_COLOR_ALPHA )

			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];

		#elif defined( USE_COLOR )

			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];

		#endif

	}

#endif
`,morphnormal_vertex:`
#ifdef USE_MORPHNORMALS

	// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:
	// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in normal = sum((target - base) * influence)
	// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting
	objectNormal *= morphTargetBaseInfluence;

	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {

		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];

	}

#endif
`,morphtarget_pars_vertex:`
#ifdef USE_MORPHTARGETS

	#ifndef USE_INSTANCING_MORPH

		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];

	#endif

	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;

	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {

		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;

		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );

	}

#endif
`,morphtarget_vertex:`
#ifdef USE_MORPHTARGETS

	// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:
	// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in position = sum((target - base) * influence)
	// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting
	transformed *= morphTargetBaseInfluence;

	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {

		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];

	}

#endif
`,normal_fragment_begin:`
float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;

#ifdef FLAT_SHADED

	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );

#else

	vec3 normal = normalize( vNormal );

	#ifdef DOUBLE_SIDED

		normal *= faceDirection;

	#endif

#endif

#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )

	#ifdef USE_TANGENT

		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

	#else

		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);

	#endif

	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;

	#endif

#endif

#ifdef USE_CLEARCOAT_NORMALMAP

	#ifdef USE_TANGENT

		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

	#else

		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );

	#endif

	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;

	#endif

#endif

// non perturbed normal for clearcoat among others

vec3 nonPerturbedNormal = normal;

`,normal_fragment_maps:`

#ifdef USE_NORMALMAP_OBJECTSPACE

	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0; // overrides both flatShading and attribute normals

	#ifdef FLIP_SIDED

		normal = - normal;

	#endif

	#ifdef DOUBLE_SIDED

		normal = normal * faceDirection;

	#endif

	normal = normalize( normalMatrix * normal );

#elif defined( USE_NORMALMAP_TANGENTSPACE )

	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;

	normal = normalize( tbn * mapN );

#elif defined( USE_BUMPMAP )

	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );

#endif
`,normal_pars_fragment:`
#ifndef FLAT_SHADED

	varying vec3 vNormal;

	#ifdef USE_TANGENT

		varying vec3 vTangent;
		varying vec3 vBitangent;

	#endif

#endif
`,normal_pars_vertex:`
#ifndef FLAT_SHADED

	varying vec3 vNormal;

	#ifdef USE_TANGENT

		varying vec3 vTangent;
		varying vec3 vBitangent;

	#endif

#endif
`,normal_vertex:`
#ifndef FLAT_SHADED // normal is computed with derivatives when FLAT_SHADED

	vNormal = normalize( transformedNormal );

	#ifdef USE_TANGENT

		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );

	#endif

#endif
`,normalmap_pars_fragment:`
#ifdef USE_NORMALMAP

	uniform sampler2D normalMap;
	uniform vec2 normalScale;

#endif

#ifdef USE_NORMALMAP_OBJECTSPACE

	uniform mat3 normalMatrix;

#endif

#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )

	// Normal Mapping Without Precomputed Tangents
	// http://www.thetenthplanet.de/archives/1180

	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {

		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );

		vec3 N = surf_norm; // normalized

		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );

		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;

		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );

		return mat3( T * scale, B * scale, N );

	}

#endif
`,clearcoat_normal_fragment_begin:`
#ifdef USE_CLEARCOAT

	vec3 clearcoatNormal = nonPerturbedNormal;

#endif
`,clearcoat_normal_fragment_maps:`
#ifdef USE_CLEARCOAT_NORMALMAP

	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;

	clearcoatNormal = normalize( tbn2 * clearcoatMapN );

#endif
`,clearcoat_pars_fragment:`

#ifdef USE_CLEARCOATMAP

	uniform sampler2D clearcoatMap;

#endif

#ifdef USE_CLEARCOAT_NORMALMAP

	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;

#endif

#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	uniform sampler2D clearcoatRoughnessMap;

#endif
`,iridescence_pars_fragment:`

#ifdef USE_IRIDESCENCEMAP

	uniform sampler2D iridescenceMap;

#endif

#ifdef USE_IRIDESCENCE_THICKNESSMAP

	uniform sampler2D iridescenceThicknessMap;

#endif
`,opaque_fragment:`
#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif

#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif

gl_FragColor = vec4( outgoingLight, diffuseColor.a );
`,packing:`
vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}

vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}

const float PackUpscale = 256. / 255.; // fraction -> 0..1 (including 1)
const float UnpackDownscale = 255. / 256.; // 0..1 -> fraction (excluding 1)
const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;

const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );

const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );

vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}

vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	// the 0.9999 tweak is unimportant, very tiny empirical improvement
	// return vec3( vuf * Inv255, gf * PackUpscale, bf * 0.9999 );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}

vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}

float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}

float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}

float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}

vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}

vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}

// NOTE: viewZ, the z-coordinate in camera space, is negative for points in front of the camera

float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	// -near maps to 0; -far maps to 1
	return ( viewZ + near ) / ( near - far );
}

float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	// maps orthographic depth in [ 0, 1 ] to viewZ
	return depth * ( near - far ) - near;
}

// NOTE: https://twitter.com/gonnavis/status/1377183786949959682

float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	// -near maps to 0; -far maps to 1
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}

float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	// maps perspective depth in [ 0, 1 ] to viewZ
	return ( near * far ) / ( ( far - near ) * depth - far );
}
`,premultiplied_alpha_fragment:`
#ifdef PREMULTIPLIED_ALPHA

	// Get normal blending with premultipled, use with CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AddEquation.
	gl_FragColor.rgb *= gl_FragColor.a;

#endif
`,project_vertex:`
vec4 mvPosition = vec4( transformed, 1.0 );

#ifdef USE_BATCHING

	mvPosition = batchingMatrix * mvPosition;

#endif

#ifdef USE_INSTANCING

	mvPosition = instanceMatrix * mvPosition;

#endif

mvPosition = modelViewMatrix * mvPosition;

gl_Position = projectionMatrix * mvPosition;
`,dithering_fragment:`
#ifdef DITHERING

	gl_FragColor.rgb = dithering( gl_FragColor.rgb );

#endif
`,dithering_pars_fragment:`
#ifdef DITHERING

	// based on https://www.shadertoy.com/view/MslGR8
	vec3 dithering( vec3 color ) {
		//Calculate grid position
		float grid_position = rand( gl_FragCoord.xy );

		//Shift the individual colors differently, thus making it even harder to see the dithering pattern
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );

		//modify shift according to grid position.
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );

		//shift the color by dither_shift
		return color + dither_shift_RGB;
	}

#endif
`,roughnessmap_fragment:`
float roughnessFactor = roughness;

#ifdef USE_ROUGHNESSMAP

	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );

	// reads channel G, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	roughnessFactor *= texelRoughness.g;

#endif
`,roughnessmap_pars_fragment:`
#ifdef USE_ROUGHNESSMAP

	uniform sampler2D roughnessMap;

#endif
`,shadowmap_pars_fragment:`
#if NUM_SPOT_LIGHT_COORDS > 0

	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];

#endif

#if NUM_SPOT_LIGHT_MAPS > 0

	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];

#endif

#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];

		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];

		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];

		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};

		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];

	#endif

	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {

		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );

		#ifdef USE_REVERSED_DEPTH_BUFFER

			return step( depth, compare );

		#else

			return step( compare, depth );

		#endif

	}

	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {

		return unpackRGBATo2Half( texture2D( shadow, uv ) );

	}

	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {

		float occlusion = 1.0;

		vec2 distribution = texture2DDistribution( shadow, uv );

		#ifdef USE_REVERSED_DEPTH_BUFFER

			float hard_shadow = step( distribution.x, compare );

		#else

			float hard_shadow = step( compare, distribution.x );

		#endif

		if ( hard_shadow != 1.0 ) {

			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance ); // Chebeyshevs inequality
			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 ); // 0.3 reduces light bleed
			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );

		}
		return occlusion;

	}

	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {

		float shadow = 1.0;

		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;

		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;

		if ( frustumTest ) {

		#if defined( SHADOWMAP_TYPE_PCF )

			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;

			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;

			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );

		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )

			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;

			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;

			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );

		#elif defined( SHADOWMAP_TYPE_VSM )

			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );

		#else // no percentage-closer filtering:

			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );

		#endif

		}

		return mix( 1.0, shadow, shadowIntensity );

	}

	// cubeToUV() maps a 3D direction vector suitable for cube texture mapping to a 2D
	// vector suitable for 2D texture mapping. This code uses the following layout for the
	// 2D texture:
	//
	// xzXZ
	//  y Y
	//
	// Y - Positive y direction
	// y - Negative y direction
	// X - Positive x direction
	// x - Negative x direction
	// Z - Positive z direction
	// z - Negative z direction
	//
	// Source and test bed:
	// https://gist.github.com/tschw/da10c43c467ce8afd0c4

	vec2 cubeToUV( vec3 v, float texelSizeY ) {

		// Number of texels to avoid at the edge of each square

		vec3 absV = abs( v );

		// Intersect unit cube

		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;

		// Apply scale to avoid seams

		// two texels less per square (one texel will do for NEAREST)
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );

		// Unwrap

		// space: -1 ... 1 range for each square
		//
		// #X##		dim    := ( 4 , 2 )
		//  # #		center := ( 1 , 1 )

		vec2 planar = v.xy;

		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;

		if ( absV.z >= almostOne ) {

			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;

		} else if ( absV.x >= almostOne ) {

			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;

		} else if ( absV.y >= almostOne ) {

			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;

		}

		// Transform to UV space

		// scale := 0.5 / dim
		// translate := ( center + 0.5 ) / dim
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );

	}

	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {

		float shadow = 1.0;

		// for point lights, the uniform @vShadowCoord is re-purposed to hold
		// the vector from the light to the world-space position of the fragment.
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );

		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {

			// dp = normalized distance from light to fragment position
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear ); // need to clamp?
			dp += shadowBias;

			// bd3D = base direction 3D
			vec3 bd3D = normalize( lightToPosition );

			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );

			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )

				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;

				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );

			#else // no percentage-closer filtering

				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );

			#endif

		}

		return mix( 1.0, shadow, shadowIntensity );

	}

#endif
`,shadowmap_pars_vertex:`

#if NUM_SPOT_LIGHT_COORDS > 0

	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];

#endif

#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];

		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];

		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};

		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): uniforms for area light shadows

	#endif
	*/

#endif
`,shadowmap_vertex:`

#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )

	// Offsetting the position used for querying occlusion along the world normal can be used to reduce shadow acne.
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;

#endif

#if defined( USE_SHADOWMAP )

	#if NUM_DIR_LIGHT_SHADOWS > 0

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {

			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;

		}
		#pragma unroll_loop_end

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {

			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;

		}
		#pragma unroll_loop_end

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): update vAreaShadowCoord with area light info

	#endif
	*/

#endif

// spot lights can be evaluated without active shadow mapping (when SpotLight.map is used)

#if NUM_SPOT_LIGHT_COORDS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {

		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;

	}
	#pragma unroll_loop_end

#endif


`,shadowmask_pars_fragment:`
float getShadowMask() {

	float shadow = 1.0;

	#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

	DirectionalLightShadow directionalLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {

		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

	SpotLightShadow spotLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {

		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

	PointLightShadow pointLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {

		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): update shadow for Area light

	#endif
	*/

	#endif

	return shadow;

}
`,skinbase_vertex:`
#ifdef USE_SKINNING

	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );

#endif
`,skinning_pars_vertex:`
#ifdef USE_SKINNING

	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;

	uniform highp sampler2D boneTexture;

	mat4 getBoneMatrix( const in float i ) {

		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );

		return mat4( v1, v2, v3, v4 );

	}

#endif
`,skinning_vertex:`
#ifdef USE_SKINNING

	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );

	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;

	transformed = ( bindMatrixInverse * skinned ).xyz;

#endif
`,skinnormal_vertex:`
#ifdef USE_SKINNING

	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;

	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;

	#ifdef USE_TANGENT

		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;

	#endif

#endif
`,specularmap_fragment:`
float specularStrength;

#ifdef USE_SPECULARMAP

	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;

#else

	specularStrength = 1.0;

#endif
`,specularmap_pars_fragment:`
#ifdef USE_SPECULARMAP

	uniform sampler2D specularMap;

#endif
`,tonemapping_fragment:`
#if defined( TONE_MAPPING )

	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );

#endif
`,tonemapping_pars_fragment:`
#ifndef saturate
// <common> may have defined saturate() already
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif

uniform float toneMappingExposure;

// exposure only
vec3 LinearToneMapping( vec3 color ) {

	return saturate( toneMappingExposure * color );

}

// source: https://www.cs.utah.edu/docs/techreports/2002/pdf/UUCS-02-001.pdf
vec3 ReinhardToneMapping( vec3 color ) {

	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );

}

// source: http://filmicworlds.com/blog/filmic-tonemapping-operators/
vec3 CineonToneMapping( vec3 color ) {

	// filmic operator by Jim Hejl and Richard Burgess-Dawson
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );

}

// source: https://github.com/selfshadow/ltc_code/blob/master/webgl/shaders/ltc/ltc_blit.fs
vec3 RRTAndODTFit( vec3 v ) {

	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;

}

// this implementation of ACES is modified to accommodate a brighter viewing environment.
// the scale factor of 1/0.6 is subjective. see discussion in #19621.

vec3 ACESFilmicToneMapping( vec3 color ) {

	// sRGB => XYZ => D65_2_D60 => AP1 => RRT_SAT
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ), // transposed from source
		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);

	// ODT_SAT => XYZ => D60_2_D65 => sRGB
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ), // transposed from source
		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);

	color *= toneMappingExposure / 0.6;

	color = ACESInputMat * color;

	// Apply RRT and ODT
	color = RRTAndODTFit( color );

	color = ACESOutputMat * color;

	// Clamp to [0, 1]
	return saturate( color );

}

// Matrices for rec 2020 <> rec 709 color space conversion
// matrix provided in row-major order so it has been transposed
// https://www.itu.int/pub/R-REP-BT.2407-2017
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);

const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);

// https://iolite-engine.com/blog_posts/minimal_agx_implementation
// Mean error^2: 3.6705141e-06
vec3 agxDefaultContrastApprox( vec3 x ) {

	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;

	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;

}

// AgX Tone Mapping implementation based on Filament, which in turn is based
// on Blender's implementation using rec 2020 primaries
// https://github.com/google/filament/pull/7236
// Inputs and outputs are encoded as Linear-sRGB.

vec3 AgXToneMapping( vec3 color ) {

	// AgX constants
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);

	// explicit AgXOutsetMatrix generated from Filaments AgXOutsetMatrixInv
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);

	// LOG2_MIN      = -10.0
	// LOG2_MAX      =  +6.5
	// MIDDLE_GRAY   =  0.18
	const float AgxMinEv = - 12.47393;  // log2( pow( 2, LOG2_MIN ) * MIDDLE_GRAY )
	const float AgxMaxEv = 4.026069;    // log2( pow( 2, LOG2_MAX ) * MIDDLE_GRAY )

	color *= toneMappingExposure;

	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;

	color = AgXInsetMatrix * color;

	// Log2 encoding
	color = max( color, 1e-10 ); // avoid 0 or negative numbers for log2
	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );

	color = clamp( color, 0.0, 1.0 );

	// Apply sigmoid
	color = agxDefaultContrastApprox( color );

	// Apply AgX look
	// v = agxLook(v, look);

	color = AgXOutsetMatrix * color;

	// Linearize
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );

	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;

	// Gamut mapping. Simple clamp for now.
	color = clamp( color, 0.0, 1.0 );

	return color;

}

// https://modelviewer.dev/examples/tone-mapping

vec3 NeutralToneMapping( vec3 color ) {

	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;

	color *= toneMappingExposure;

	float x = min( color.r, min( color.g, color.b ) );

	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;

	color -= offset;

	float peak = max( color.r, max( color.g, color.b ) );

	if ( peak < StartCompression ) return color;

	float d = 1. - StartCompression;

	float newPeak = 1. - d * d / ( peak + d - StartCompression );

	color *= newPeak / peak;

	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );

	return mix( color, vec3( newPeak ), g );

}

vec3 CustomToneMapping( vec3 color ) { return color; }
`,transmission_fragment:`
#ifdef USE_TRANSMISSION

	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;

	#ifdef USE_TRANSMISSIONMAP

		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;

	#endif

	#ifdef USE_THICKNESSMAP

		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;

	#endif

	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );

	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );

	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );

	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );

#endif
`,transmission_pars_fragment:`
#ifdef USE_TRANSMISSION

	// Transmission code is based on glTF-Sampler-Viewer
	// https://github.com/KhronosGroup/glTF-Sample-Viewer

	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;

	#ifdef USE_TRANSMISSIONMAP

		uniform sampler2D transmissionMap;

	#endif

	#ifdef USE_THICKNESSMAP

		uniform sampler2D thicknessMap;

	#endif

	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;

	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;

	varying vec3 vWorldPosition;

	// Mipped Bicubic Texture Filtering by N8
	// https://www.shadertoy.com/view/Dl2SDW

	float w0( float a ) {

		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );

	}

	float w1( float a ) {

		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );

	}

	float w2( float a ){

		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );

	}

	float w3( float a ) {

		return ( 1.0 / 6.0 ) * ( a * a * a );

	}

	// g0 and g1 are the two amplitude functions
	float g0( float a ) {

		return w0( a ) + w1( a );

	}

	float g1( float a ) {

		return w2( a ) + w3( a );

	}

	// h0 and h1 are the two offset functions
	float h0( float a ) {

		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );

	}

	float h1( float a ) {

		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );

	}

	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {

		uv = uv * texelSize.zw + 0.5;

		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );

		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );

		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;

		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );

	}

	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {

		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );

	}

	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {

		// Direction of refracted light.
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );

		// Compute rotation-independent scaling of the model matrix.
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );

		// The thickness is specified in local space.
		return normalize( refractionVector ) * thickness * modelScale;

	}

	float applyIorToRoughness( const in float roughness, const in float ior ) {

		// Scale roughness with IOR so that an IOR of 1.0 results in no microfacet refraction and
		// an IOR of 1.5 results in the default amount of microfacet refraction.
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );

	}

	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {

		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );

	}

	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {

		if ( isinf( attenuationDistance ) ) {

			// Attenuation distance is +∞, i.e. the transmitted color is not attenuated at all.
			return vec3( 1.0 );

		} else {

			// Compute light attenuation using Beer's law.
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance ); // Beer's law
			return transmittance;

		}

	}

	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {

		vec4 transmittedLight;
		vec3 transmittance;

		#ifdef USE_DISPERSION

			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );

			for ( int i = 0; i < 3; i ++ ) {

				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;

				// Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;

				// Sample framebuffer to get pixel the refracted ray hits.
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;

				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];

			}

			transmittedLight.a /= 3.0;

		#else

			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;

			// Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;

			// Sample framebuffer to get pixel the refracted ray hits.
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );

		#endif

		vec3 attenuatedColor = transmittance * transmittedLight.rgb;

		// Get the specular component.
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );

		// As less light is transmitted, the opacity should be increased. This simple approximation does a decent job
		// of modulating a CSS background, and has no effect when the buffer is opaque, due to a solid object or clear color.
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;

		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );

	}
#endif
`,uv_pars_fragment:`
#if defined( USE_UV ) || defined( USE_ANISOTROPY )

	varying vec2 vUv;

#endif
#ifdef USE_MAP

	varying vec2 vMapUv;

#endif
#ifdef USE_ALPHAMAP

	varying vec2 vAlphaMapUv;

#endif
#ifdef USE_LIGHTMAP

	varying vec2 vLightMapUv;

#endif
#ifdef USE_AOMAP

	varying vec2 vAoMapUv;

#endif
#ifdef USE_BUMPMAP

	varying vec2 vBumpMapUv;

#endif
#ifdef USE_NORMALMAP

	varying vec2 vNormalMapUv;

#endif
#ifdef USE_EMISSIVEMAP

	varying vec2 vEmissiveMapUv;

#endif
#ifdef USE_METALNESSMAP

	varying vec2 vMetalnessMapUv;

#endif
#ifdef USE_ROUGHNESSMAP

	varying vec2 vRoughnessMapUv;

#endif
#ifdef USE_ANISOTROPYMAP

	varying vec2 vAnisotropyMapUv;

#endif
#ifdef USE_CLEARCOATMAP

	varying vec2 vClearcoatMapUv;

#endif
#ifdef USE_CLEARCOAT_NORMALMAP

	varying vec2 vClearcoatNormalMapUv;

#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	varying vec2 vClearcoatRoughnessMapUv;

#endif
#ifdef USE_IRIDESCENCEMAP

	varying vec2 vIridescenceMapUv;

#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP

	varying vec2 vIridescenceThicknessMapUv;

#endif
#ifdef USE_SHEEN_COLORMAP

	varying vec2 vSheenColorMapUv;

#endif
#ifdef USE_SHEEN_ROUGHNESSMAP

	varying vec2 vSheenRoughnessMapUv;

#endif
#ifdef USE_SPECULARMAP

	varying vec2 vSpecularMapUv;

#endif
#ifdef USE_SPECULAR_COLORMAP

	varying vec2 vSpecularColorMapUv;

#endif
#ifdef USE_SPECULAR_INTENSITYMAP

	varying vec2 vSpecularIntensityMapUv;

#endif
#ifdef USE_TRANSMISSIONMAP

	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;

#endif
#ifdef USE_THICKNESSMAP

	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;

#endif
`,uv_pars_vertex:`
#if defined( USE_UV ) || defined( USE_ANISOTROPY )

	varying vec2 vUv;

#endif
#ifdef USE_MAP

	uniform mat3 mapTransform;
	varying vec2 vMapUv;

#endif
#ifdef USE_ALPHAMAP

	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;

#endif
#ifdef USE_LIGHTMAP

	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;

#endif
#ifdef USE_AOMAP

	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;

#endif
#ifdef USE_BUMPMAP

	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;

#endif
#ifdef USE_NORMALMAP

	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;

#endif
#ifdef USE_DISPLACEMENTMAP

	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;

#endif
#ifdef USE_EMISSIVEMAP

	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;

#endif
#ifdef USE_METALNESSMAP

	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;

#endif
#ifdef USE_ROUGHNESSMAP

	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;

#endif
#ifdef USE_ANISOTROPYMAP

	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;

#endif
#ifdef USE_CLEARCOATMAP

	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;

#endif
#ifdef USE_CLEARCOAT_NORMALMAP

	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;

#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;

#endif
#ifdef USE_SHEEN_COLORMAP

	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;

#endif
#ifdef USE_SHEEN_ROUGHNESSMAP

	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;

#endif
#ifdef USE_IRIDESCENCEMAP

	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;

#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP

	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;

#endif
#ifdef USE_SPECULARMAP

	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;

#endif
#ifdef USE_SPECULAR_COLORMAP

	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;

#endif
#ifdef USE_SPECULAR_INTENSITYMAP

	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;

#endif
#ifdef USE_TRANSMISSIONMAP

	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;

#endif
#ifdef USE_THICKNESSMAP

	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;

#endif
`,uv_vertex:`
#if defined( USE_UV ) || defined( USE_ANISOTROPY )

	vUv = vec3( uv, 1 ).xy;

#endif
#ifdef USE_MAP

	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;

#endif
#ifdef USE_ALPHAMAP

	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_LIGHTMAP

	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_AOMAP

	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_BUMPMAP

	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_NORMALMAP

	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_DISPLACEMENTMAP

	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_EMISSIVEMAP

	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_METALNESSMAP

	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_ROUGHNESSMAP

	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_ANISOTROPYMAP

	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_CLEARCOATMAP

	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_CLEARCOAT_NORMALMAP

	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_IRIDESCENCEMAP

	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP

	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SHEEN_COLORMAP

	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SHEEN_ROUGHNESSMAP

	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SPECULARMAP

	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SPECULAR_COLORMAP

	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SPECULAR_INTENSITYMAP

	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_TRANSMISSIONMAP

	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_THICKNESSMAP

	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;

#endif
`,worldpos_vertex:`
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0

	vec4 worldPosition = vec4( transformed, 1.0 );

	#ifdef USE_BATCHING

		worldPosition = batchingMatrix * worldPosition;

	#endif

	#ifdef USE_INSTANCING

		worldPosition = instanceMatrix * worldPosition;

	#endif

	worldPosition = modelMatrix * worldPosition;

#endif
`,background_vert:`
varying vec2 vUv;
uniform mat3 uvTransform;

void main() {

	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;

	gl_Position = vec4( position.xy, 1.0, 1.0 );

}
`,background_frag:`
uniform sampler2D t2D;
uniform float backgroundIntensity;

varying vec2 vUv;

void main() {

	vec4 texColor = texture2D( t2D, vUv );

	#ifdef DECODE_VIDEO_TEXTURE

		// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures

		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );

	#endif

	texColor.rgb *= backgroundIntensity;

	gl_FragColor = texColor;

	#include <tonemapping_fragment>
	#include <colorspace_fragment>

}
`,backgroundCube_vert:`
varying vec3 vWorldDirection;

#include <common>

void main() {

	vWorldDirection = transformDirection( position, modelMatrix );

	#include <begin_vertex>
	#include <project_vertex>

	gl_Position.z = gl_Position.w; // set z to camera.far

}
`,backgroundCube_frag:`

#ifdef ENVMAP_TYPE_CUBE

	uniform samplerCube envMap;

#elif defined( ENVMAP_TYPE_CUBE_UV )

	uniform sampler2D envMap;

#endif

uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;

varying vec3 vWorldDirection;

#include <cube_uv_reflection_fragment>

void main() {

	#ifdef ENVMAP_TYPE_CUBE

		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );

	#elif defined( ENVMAP_TYPE_CUBE_UV )

		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );

	#else

		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );

	#endif

	texColor.rgb *= backgroundIntensity;

	gl_FragColor = texColor;

	#include <tonemapping_fragment>
	#include <colorspace_fragment>

}
`,cube_vert:`
varying vec3 vWorldDirection;

#include <common>

void main() {

	vWorldDirection = transformDirection( position, modelMatrix );

	#include <begin_vertex>
	#include <project_vertex>

	gl_Position.z = gl_Position.w; // set z to camera.far

}
`,cube_frag:`
uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;

varying vec3 vWorldDirection;

void main() {

	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );

	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;

	#include <tonemapping_fragment>
	#include <colorspace_fragment>

}
`,depth_vert:`
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

// This is used for computing an equivalent of gl_FragCoord.z that is as high precision as possible.
// Some platforms compute gl_FragCoord at a lower precision which makes the manually computed value better for
// depth-based postprocessing effects. Reproduced on iPad with A10 processor / iPadOS 13.3.1.
varying vec2 vHighPrecisionZW;

void main() {

	#include <uv_vertex>

	#include <batching_vertex>
	#include <skinbase_vertex>

	#include <morphinstance_vertex>

	#ifdef USE_DISPLACEMENTMAP

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vHighPrecisionZW = gl_Position.zw;

}
`,depth_frag:`
#if DEPTH_PACKING == 3200

	uniform float opacity;

#endif

#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

varying vec2 vHighPrecisionZW;

void main() {

	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>

	#if DEPTH_PACKING == 3200

		diffuseColor.a = opacity;

	#endif

	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>

	#include <logdepthbuf_fragment>

	// Higher precision equivalent of gl_FragCoord.z

	#ifdef USE_REVERSED_DEPTH_BUFFER

		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];

	#else

		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;

	#endif

	#if DEPTH_PACKING == 3200

		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );

	#elif DEPTH_PACKING == 3201

		gl_FragColor = packDepthToRGBA( fragCoordZ );

	#elif DEPTH_PACKING == 3202

		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );

	#elif DEPTH_PACKING == 3203

		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );

	#endif

}
`,distanceRGBA_vert:`
#define DISTANCE

varying vec3 vWorldPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>

	#include <batching_vertex>
	#include <skinbase_vertex>

	#include <morphinstance_vertex>

	#ifdef USE_DISPLACEMENTMAP

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>

	vWorldPosition = worldPosition.xyz;

}
`,distanceRGBA_frag:`
#define DISTANCE

uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;

#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>

void main () {

	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>

	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>

	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist ); // clamp to [ 0, 1 ]

	gl_FragColor = packDepthToRGBA( dist );

}
`,equirect_vert:`
varying vec3 vWorldDirection;

#include <common>

void main() {

	vWorldDirection = transformDirection( position, modelMatrix );

	#include <begin_vertex>
	#include <project_vertex>

}
`,equirect_frag:`
uniform sampler2D tEquirect;

varying vec3 vWorldDirection;

#include <common>

void main() {

	vec3 direction = normalize( vWorldDirection );

	vec2 sampleUV = equirectUv( direction );

	gl_FragColor = texture2D( tEquirect, sampleUV );

	#include <tonemapping_fragment>
	#include <colorspace_fragment>

}
`,linedashed_vert:`
uniform float scale;
attribute float lineDistance;

varying float vLineDistance;

#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	vLineDistance = scale * lineDistance;

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

}
`,linedashed_frag:`
uniform vec3 diffuse;
uniform float opacity;

uniform float dashSize;
uniform float totalSize;

varying float vLineDistance;

#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	if ( mod( vLineDistance, totalSize ) > dashSize ) {

		discard;

	}

	vec3 outgoingLight = vec3( 0.0 );

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>

	outgoingLight = diffuseColor.rgb; // simple shader

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>

}
`,meshbasic_vert:`
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>

}
`,meshbasic_frag:`
uniform vec3 diffuse;
uniform float opacity;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif

#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );

	// accumulation (baked indirect lighting only)
	#ifdef USE_LIGHTMAP

		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;

	#else

		reflectedLight.indirectDiffuse += vec3( 1.0 );

	#endif

	// modulation
	#include <aomap_fragment>

	reflectedLight.indirectDiffuse *= diffuseColor.rgb;

	vec3 outgoingLight = reflectedLight.indirectDiffuse;

	#include <envmap_fragment>

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshlambert_vert:`
#define LAMBERT

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`,meshlambert_frag:`
#define LAMBERT

uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;

	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshmatcap_vert:`
#define MATCAP

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>

#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

	vViewPosition = - mvPosition.xyz;

}
`,meshmatcap_frag:`
#define MATCAP

uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;

varying vec3 vViewPosition;

#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>

	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5; // 0.495 to remove artifacts caused by undersized matcap disks

	#ifdef USE_MATCAP

		vec4 matcapColor = texture2D( matcap, uv );

	#else

		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 ); // default if matcap is missing

	#endif

	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshnormal_vert:`
#define NORMAL

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )

	varying vec3 vViewPosition;

#endif

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )

	vViewPosition = - mvPosition.xyz;

#endif

}
`,meshnormal_frag:`
#define NORMAL

uniform float opacity;

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )

	varying vec3 vViewPosition;

#endif

#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );

	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>

	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );

	#ifdef OPAQUE

		gl_FragColor.a = 1.0;

	#endif

}
`,meshphong_vert:`
#define PHONG

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`,meshphong_frag:`
#define PHONG

uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;

	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshphysical_vert:`
#define STANDARD

varying vec3 vViewPosition;

#ifdef USE_TRANSMISSION

	varying vec3 vWorldPosition;

#endif

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

#ifdef USE_TRANSMISSION

	vWorldPosition = worldPosition.xyz;

#endif
}
`,meshphysical_frag:`
#define STANDARD

#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif

uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;

#ifdef IOR
	uniform float ior;
#endif

#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;

	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif

	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif

#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif

#ifdef USE_DISPERSION
	uniform float dispersion;
#endif

#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif

#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;

	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif

	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif

#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;

	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif

varying vec3 vViewPosition;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;

	#include <transmission_fragment>

	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;

	#ifdef USE_SHEEN

		// Sheen energy compensation approximation calculation can be found at the end of
		// https://drive.google.com/file/d/1T0D1VSyR4AllqIJTQAraEIzjlb5h4FKH/view?usp=sharing
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );

		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;

	#endif

	#ifdef USE_CLEARCOAT

		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );

		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );

		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;

	#endif

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshtoon_vert:`
#define TOON

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`,meshtoon_frag:`
#define TOON

uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,points_vert:`
uniform float size;
uniform float scale;

#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

#ifdef USE_POINTS_UV

	varying vec2 vUv;
	uniform mat3 uvTransform;

#endif

void main() {

	#ifdef USE_POINTS_UV

		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;

	#endif

	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>

	gl_PointSize = size;

	#ifdef USE_SIZEATTENUATION

		bool isPerspective = isPerspectiveMatrix( projectionMatrix );

		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );

	#endif

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>

}
`,points_frag:`
uniform vec3 diffuse;
uniform float opacity;

#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	vec3 outgoingLight = vec3( 0.0 );

	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>

	outgoingLight = diffuseColor.rgb;

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>

}
`,shadow_vert:`
#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>

void main() {

	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`,shadow_frag:`
uniform vec3 color;
uniform float opacity;

#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>

void main() {

	#include <logdepthbuf_fragment>

	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );

	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>

}
`,sprite_vert:`
uniform float rotation;
uniform vec2 center;

#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>

	vec4 mvPosition = modelViewMatrix[ 3 ];

	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );

	#ifndef USE_SIZEATTENUATION

		bool isPerspective = isPerspectiveMatrix( projectionMatrix );

		if ( isPerspective ) scale *= - mvPosition.z;

	#endif

	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;

	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;

	mvPosition.xy += rotatedPosition;

	gl_Position = projectionMatrix * mvPosition;

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

}
`,sprite_frag:`
uniform vec3 diffuse;
uniform float opacity;

#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	vec3 outgoingLight = vec3( 0.0 );

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>

	outgoingLight = diffuseColor.rgb;

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>

}
`},Q={common:{diffuse:{value:new X(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new q}},envmap:{envMap:{value:null},envMapRotation:{value:new q},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new q},normalScale:{value:new G(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new X(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new X(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0},uvTransform:{value:new q}},sprite:{diffuse:{value:new X(0xffffff)},opacity:{value:1},center:{value:new G(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}}},fh={basic:{uniforms:Cu([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:Z.meshbasic_vert,fragmentShader:Z.meshbasic_frag},lambert:{uniforms:Cu([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)}}]),vertexShader:Z.meshlambert_vert,fragmentShader:Z.meshlambert_frag},phong:{uniforms:Cu([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},specular:{value:new X(1118481)},shininess:{value:30}}]),vertexShader:Z.meshphong_vert,fragmentShader:Z.meshphong_frag},standard:{uniforms:Cu([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new X(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag},toon:{uniforms:Cu([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new X(0)}}]),vertexShader:Z.meshtoon_vert,fragmentShader:Z.meshtoon_frag},matcap:{uniforms:Cu([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:Z.meshmatcap_vert,fragmentShader:Z.meshmatcap_frag},points:{uniforms:Cu([Q.points,Q.fog]),vertexShader:Z.points_vert,fragmentShader:Z.points_frag},dashed:{uniforms:Cu([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Z.linedashed_vert,fragmentShader:Z.linedashed_frag},depth:{uniforms:Cu([Q.common,Q.displacementmap]),vertexShader:Z.depth_vert,fragmentShader:Z.depth_frag},normal:{uniforms:Cu([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:Z.meshnormal_vert,fragmentShader:Z.meshnormal_frag},sprite:{uniforms:Cu([Q.sprite,Q.fog]),vertexShader:Z.sprite_vert,fragmentShader:Z.sprite_frag},background:{uniforms:{uvTransform:{value:new q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Z.background_vert,fragmentShader:Z.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new q}},vertexShader:Z.backgroundCube_vert,fragmentShader:Z.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Z.cube_vert,fragmentShader:Z.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Z.equirect_vert,fragmentShader:Z.equirect_frag},distanceRGBA:{uniforms:Cu([Q.common,Q.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Z.distanceRGBA_vert,fragmentShader:Z.distanceRGBA_frag},shadow:{uniforms:Cu([Q.lights,Q.fog,{color:{value:new X(0)},opacity:{value:1}}]),vertexShader:Z.shadow_vert,fragmentShader:Z.shadow_frag}};fh.physical={uniforms:Cu([fh.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new q},clearcoatNormalScale:{value:new G(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new q},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new q},sheen:{value:0},sheenColor:{value:new X(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new q},transmissionSamplerSize:{value:new G},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new q},attenuationDistance:{value:0},attenuationColor:{value:new X(0)},specularColor:{value:new X(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new q},anisotropyVector:{value:new G},anisotropyMap:{value:null},anisotropyMapTransform:{value:new q}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag};var ph={r:0,b:0,g:0},mh=new oc,hh=new Y;function gh(e,t,n,r,i,a,o){let s=new X(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function h(t,n){t.getRGB(ph,Tu(e)),r.buffers.color.setClear(ph.r,ph.g,ph.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:function(t){let n=!1,i=m(t);i===null?h(s,c):i&&i.isColor&&(h(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=m(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new vu(new xu(1,1,1),new nd({name:`BackgroundCubeMaterial`,uniforms:Su(fh.backgroundCube.uniforms),vertexShader:fh.backgroundCube.vertexShader,fragmentShader:fh.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),mh.copy(n.backgroundRotation),mh.x*=-1,mh.y*=-1,mh.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(mh.y*=-1,mh.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(hh.makeRotationFromEuler(mh)),u.material.toneMapped=J.getTransfer(r.colorSpace)!==ca,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new vu(new rp(2,2),new nd({name:`BackgroundMaterial`,uniforms:Su(fh.background.uniforms),vertexShader:fh.background.vertexShader,fragmentShader:fh.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=J.getTransfer(r.colorSpace)!==ca,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}}}function _h(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=u(e.createVertexArray()),s[a]=c),c}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function vh(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function yh(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reversedDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function bh(e){let t=this,n=null,r=0,i=!1,a=!1,o=new uf,s=new q,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function xh(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new fd(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var Sh=4,Ch=[.125,.215,.35,.446,.526,.582],wh=20,Th=new cm,Eh=new X,eg=null,tg=0,ng=0,rg=!1,ig=(1+Math.sqrt(5))/2,ag=1/ig,og=[new K(-ig,ag,0),new K(ig,ag,0),new K(-ag,0,ig),new K(ag,0,ig),new K(0,ig,-ag),new K(0,ig,ag),new K(-1,1,-1),new K(1,1,-1),new K(-1,1,1),new K(1,1,1)],sg=new K,cg=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=sg}=i;eg=this._renderer.getRenderTarget(),tg=this._renderer.getActiveCubeFace(),ng=this._renderer.getActiveMipmapLevel(),rg=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=mg(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=pg(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(eg,tg,ng),this._renderer.xr.enabled=rg,e.scissorTest=!1,dg(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),eg=this._renderer.getRenderTarget(),tg=this._renderer.getActiveCubeFace(),ng=this._renderer.getActiveMipmapLevel(),rg=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:_n,minFilter:_n,generateMipmaps:!1,type:er,format:sr,colorSpace:oa,depthBuffer:!1},r=ug(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ug(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=lg(r)),this._blurMaterial=fg(r,e,t)}return r}_compileMaterial(e){let t=new vu(this._lodPlanes[0],e);this._renderer.compile(t,Th)}_sceneToCubeUV(e,t,n,r,i){let a=new sd(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(Eh),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null));let d=new vl({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),f=new vu(new xu,d),p=!1,m=e.background;m?m.isColor&&(d.color.copy(m),e.background=null,p=!0):(d.color.copy(Eh),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;dg(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(f,a),c.render(e,a)}f.geometry.dispose(),f.material.dispose(),c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=mg()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=pg());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new vu(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;dg(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,Th)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=og[(r-t-1)%og.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new vu(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):wh;m>wh&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${wh}`);let h=[],g=0;for(let e=0;e<wh;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];dg(t,3*v*(r>_-Sh?r-_+Sh:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,Th)}};function lg(e){let t=[],n=[],r=[],i=e,a=e-Sh+1+Ch.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-Sh?s=Ch[o-e+Sh-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new ou;h.setAttribute(`position`,new Sl(f,3)),h.setAttribute(`uv`,new Sl(p,2)),h.setAttribute(`faceIndex`,new Sl(m,1)),t.push(h),i>Sh&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function ug(e,t,n){let r=new xo(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function dg(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function fg(e,t,n){let r=new Float32Array(wh),i=new K(0,1,0);return new nd({name:`SphericalGaussianBlur`,defines:{n:wh,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:hg(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function pg(){return new nd({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:hg(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function mg(){return new nd({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:hg(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function hg(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function gg(e){let t=new WeakMap,n=null;function r(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(a),l=o===void 0?0:o.texture.pmremVersion;if(a.isRenderTargetTexture&&a.pmremVersion!==l)return n===null&&(n=new cg(e)),o=s?n.fromEquirectangular(a,o):n.fromCubemap(a,o),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),o.texture;if(o!==void 0)return o.texture;{let l=a.image;return s&&l&&l.height>0||c&&l&&r(l)?(n===null&&(n=new cg(e)),o=s?n.fromEquirectangular(a):n.fromCubemap(a),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),a.addEventListener(`dispose`,i),o.texture):null}}}return a},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function _g(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&io(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function vg(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(eo(n)?wl:Cl)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function yg(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function bg(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function xg(e,t,n){let r=new WeakMap,i=new yo;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new So(h,p,m,u);g.type=En,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new G(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function Sg(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var Cg=new vo,wg=new np(1,1),Tg=new So,Eg=new Co,e_=new dd,t_=[],n_=[],r_=new Float32Array(16),i_=new Float32Array(9),a_=new Float32Array(4);function o_(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=t_[i];if(a===void 0&&(a=new Float32Array(i),t_[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function s_(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function c_(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function l_(e,t){let n=n_[t];n===void 0&&(n=new Int32Array(t),n_[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function u_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function d_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(s_(n,t))return;e.uniform2fv(this.addr,t),c_(n,t)}}function f_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(s_(n,t))return;e.uniform3fv(this.addr,t),c_(n,t)}}function p_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(s_(n,t))return;e.uniform4fv(this.addr,t),c_(n,t)}}function m_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(s_(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),c_(n,t)}else{if(s_(n,r))return;a_.set(r),e.uniformMatrix2fv(this.addr,!1,a_),c_(n,r)}}function h_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(s_(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),c_(n,t)}else{if(s_(n,r))return;i_.set(r),e.uniformMatrix3fv(this.addr,!1,i_),c_(n,r)}}function g_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(s_(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),c_(n,t)}else{if(s_(n,r))return;r_.set(r),e.uniformMatrix4fv(this.addr,!1,r_),c_(n,r)}}function __(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function v_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(s_(n,t))return;e.uniform2iv(this.addr,t),c_(n,t)}}function y_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(s_(n,t))return;e.uniform3iv(this.addr,t),c_(n,t)}}function b_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(s_(n,t))return;e.uniform4iv(this.addr,t),c_(n,t)}}function x_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function S_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(s_(n,t))return;e.uniform2uiv(this.addr,t),c_(n,t)}}function C_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(s_(n,t))return;e.uniform3uiv(this.addr,t),c_(n,t)}}function w_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(s_(n,t))return;e.uniform4uiv(this.addr,t),c_(n,t)}}function T_(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(wg.compareFunction=515,a=wg):a=Cg,n.setTexture2D(t||a,i)}function E_(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Eg,i)}function e1(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||e_,i)}function t1(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Tg,i)}function n1(e){switch(e){case 5126:return u_;case 35664:return d_;case 35665:return f_;case 35666:return p_;case 35674:return m_;case 35675:return h_;case 35676:return g_;case 5124:case 35670:return __;case 35667:case 35671:return v_;case 35668:case 35672:return y_;case 35669:case 35673:return b_;case 5125:return x_;case 36294:return S_;case 36295:return C_;case 36296:return w_;case 35678:case 36198:case 36298:case 36306:case 35682:return T_;case 35679:case 36299:case 36307:return E_;case 35680:case 36300:case 36308:case 36293:return e1;case 36289:case 36303:case 36311:case 36292:return t1}}function r1(e,t){e.uniform1fv(this.addr,t)}function i1(e,t){let n=o_(t,this.size,2);e.uniform2fv(this.addr,n)}function a1(e,t){let n=o_(t,this.size,3);e.uniform3fv(this.addr,n)}function o1(e,t){let n=o_(t,this.size,4);e.uniform4fv(this.addr,n)}function s1(e,t){let n=o_(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function c1(e,t){let n=o_(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function l1(e,t){let n=o_(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function u1(e,t){e.uniform1iv(this.addr,t)}function d1(e,t){e.uniform2iv(this.addr,t)}function f1(e,t){e.uniform3iv(this.addr,t)}function p1(e,t){e.uniform4iv(this.addr,t)}function m1(e,t){e.uniform1uiv(this.addr,t)}function h1(e,t){e.uniform2uiv(this.addr,t)}function g1(e,t){e.uniform3uiv(this.addr,t)}function _1(e,t){e.uniform4uiv(this.addr,t)}function v1(e,t,n){let r=this.cache,i=t.length,a=l_(n,i);s_(r,a)||(e.uniform1iv(this.addr,a),c_(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||Cg,a[e])}function y1(e,t,n){let r=this.cache,i=t.length,a=l_(n,i);s_(r,a)||(e.uniform1iv(this.addr,a),c_(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Eg,a[e])}function b1(e,t,n){let r=this.cache,i=t.length,a=l_(n,i);s_(r,a)||(e.uniform1iv(this.addr,a),c_(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||e_,a[e])}function x1(e,t,n){let r=this.cache,i=t.length,a=l_(n,i);s_(r,a)||(e.uniform1iv(this.addr,a),c_(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Tg,a[e])}function S1(e){switch(e){case 5126:return r1;case 35664:return i1;case 35665:return a1;case 35666:return o1;case 35674:return s1;case 35675:return c1;case 35676:return l1;case 5124:case 35670:return u1;case 35667:case 35671:return d1;case 35668:case 35672:return f1;case 35669:case 35673:return p1;case 5125:return m1;case 36294:return h1;case 36295:return g1;case 36296:return _1;case 35678:case 36198:case 36298:case 36306:case 35682:return v1;case 35679:case 36299:case 36307:return y1;case 35680:case 36300:case 36308:case 36293:return b1;case 36289:case 36303:case 36311:case 36292:return x1}}var C1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=n1(t.type)}},w1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=S1(t.type)}},T1=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},E1=/(\w+)(\])?(\[|\.)?/g;function e0(e,t){e.seq.push(t),e.map[t.id]=t}function t0(e,t,n){let r=e.name,i=r.length;for(E1.lastIndex=0;;){let a=E1.exec(r),o=E1.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){e0(n,l===void 0?new C1(s,e,t):new w1(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new T1(s),e0(n,e)),n=e}}}var n0=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);t0(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function r0(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var i0=37297,a0=0;function o0(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var s0=new q;function c0(e){J._getMatrix(s0,J.workingColorSpace,e);let t=`mat3( ${s0.elements.map(e=>e.toFixed(4))} )`;switch(J.getTransfer(e)){case sa:return[t,`LinearTransferOETF`];case ca:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function l0(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+o0(e.getShaderSource(t),r)}return i}function u0(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var d0=new K;function f0(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function p0(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function m0(e){return e!==``}function h0(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function g0(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var _0=/^[ \t]*#include +<([\w\d./]+)>/gm;function v0(e){return e.replace(_0,b0)}var y0=new Map;function b0(e,t){let n=Z[t];if(n===void 0){let e=y0.get(t);if(e!==void 0)n=Z[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return v0(n)}var x0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function S0(e){return e.replace(x0,C0)}function C0(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function w0(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function T0(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function E0(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function ev(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function tv(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function nv(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=T0(n),d=E0(n),f=ev(n),p=tv(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(m0).join(`
`),h=f0(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(m0).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(m0).join(`
`)).length>0&&(v+=`
`)):(_=[w0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(m0).join(`
`),v=[w0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Z.tonemapping_pars_fragment,n.toneMapping===0?``:u0(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Z.colorspace_pars_fragment,function(e,t){let n=c0(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(J.getLuminanceCoefficients(d0),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${d0.x.toFixed(4)}, ${d0.y.toFixed(4)}, ${d0.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(m0).join(`
`)),s=v0(s),s=h0(s,n),s=g0(s,n),c=v0(c),c=h0(c,n),c=g0(c,n),s=S0(s),c=S0(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=r0(a,a.VERTEX_SHADER,b),C=r0(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g)||``,r=a.getShaderInfoLog(S)||``,i=a.getShaderInfoLog(C)||``,o=n.trim(),s=r.trim(),c=i.trim(),l=!0,u=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=l0(a,S,`vertex`),n=l0(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:_},fragmentShader:{log:c,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new n0(a,g),E=p0(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,i0)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=a0++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var rv=0,iv=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new av(e),t.set(e,n)),n}},av=class{constructor(e){this.id=rv++,this.code=e,this.usedTimes=0}};function ov(e,t,n,r,i,a,o){let s=new sc,c=new iv,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),t.gradientMap&&s.enable(22),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),e.push(s.mask)}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=fh[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),A=c.getFragmentShaderID(a);let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=_.isInstancedMesh===!0,ee=_.isBatchedMesh===!0,te=!!a.map,ne=!!a.matcap,P=!!x,re=!!a.aoMap,ie=!!a.lightMap,ae=!!a.bumpMap,oe=!!a.normalMap,se=!!a.displacementMap,ce=!!a.emissiveMap,le=!!a.metalnessMap,F=!!a.roughnessMap,ue=a.anisotropy>0,de=a.clearcoat>0,I=a.dispersion>0,fe=a.iridescence>0,L=a.sheen>0,pe=a.transmission>0,R=ue&&!!a.anisotropyMap,me=de&&!!a.clearcoatMap,z=de&&!!a.clearcoatNormalMap,B=de&&!!a.clearcoatRoughnessMap,he=fe&&!!a.iridescenceMap,ge=fe&&!!a.iridescenceThicknessMap,_e=L&&!!a.sheenColorMap,ve=L&&!!a.sheenRoughnessMap,ye=!!a.specularMap,be=!!a.specularColorMap,xe=!!a.specularIntensityMap,Se=pe&&!!a.transmissionMap,Ce=pe&&!!a.thicknessMap,we=!!a.gradientMap,Te=!!a.alphaMap,Ee=a.alphaTest>0,et=!!a.alphaHash,tt=!!a.extensions,nt=0;a.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(nt=e.toneMapping);let rt={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:ee,batchingColor:ee&&_._colorsTexture!==null,instancing:N,instancingColor:N&&_.instanceColor!==null,instancingMorph:N&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:oa,alphaToCoverage:!!a.alphaToCoverage,map:te,matcap:ne,envMap:P,envMapMode:P&&x.mapping,envMapCubeUVHeight:S,aoMap:re,lightMap:ie,bumpMap:ae,normalMap:oe,displacementMap:f&&se,emissiveMap:ce,normalMapObjectSpace:oe&&a.normalMapType===1,normalMapTangentSpace:oe&&a.normalMapType===0,metalnessMap:le,roughnessMap:F,anisotropy:ue,anisotropyMap:R,clearcoat:de,clearcoatMap:me,clearcoatNormalMap:z,clearcoatRoughnessMap:B,dispersion:I,iridescence:fe,iridescenceMap:he,iridescenceThicknessMap:ge,sheen:L,sheenColorMap:_e,sheenRoughnessMap:ve,specularMap:ye,specularColorMap:be,specularIntensityMap:xe,transmission:pe,transmissionMap:Se,thicknessMap:Ce,gradientMap:we,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:Te,alphaTest:Ee,alphaHash:et,combine:a.combine,mapUv:te&&h(a.map.channel),aoMapUv:re&&h(a.aoMap.channel),lightMapUv:ie&&h(a.lightMap.channel),bumpMapUv:ae&&h(a.bumpMap.channel),normalMapUv:oe&&h(a.normalMap.channel),displacementMapUv:se&&h(a.displacementMap.channel),emissiveMapUv:ce&&h(a.emissiveMap.channel),metalnessMapUv:le&&h(a.metalnessMap.channel),roughnessMapUv:F&&h(a.roughnessMap.channel),anisotropyMapUv:R&&h(a.anisotropyMap.channel),clearcoatMapUv:me&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:z&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:he&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:ge&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:ve&&h(a.sheenRoughnessMap.channel),specularMapUv:ye&&h(a.specularMap.channel),specularColorMapUv:be&&h(a.specularColorMap.channel),specularIntensityMapUv:xe&&h(a.specularIntensityMap.channel),transmissionMapUv:Se&&h(a.transmissionMap.channel),thicknessMapUv:Ce&&h(a.thicknessMap.channel),alphaMapUv:Te&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(oe||ue),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(te||Te),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0&&a.wireframe===!1,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:nt,decodeVideoTexture:te&&a.map.isVideoTexture===!0&&J.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&a.emissiveMap.isVideoTexture===!0&&J.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:tt&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(tt&&a.extensions.multiDraw===!0||ee)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return rt.vertexUv1s=l.has(1),rt.vertexUv2s=l.has(2),rt.vertexUv3s=l.has(3),l.clear(),rt},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=fh[t];n=Eu.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new nv(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function sv(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function cv(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function lv(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function uv(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||cv),r.length>1&&r.sort(t||lv),i.length>1&&i.sort(t||lv)}}}function dv(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new uv,e.set(t,[i])):n>=r.length?(i=new uv,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function fv(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new K,color:new X};break;case`SpotLight`:n={position:new K,direction:new K,color:new X,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new X,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new X,groundColor:new X};break;case`RectAreaLight`:n={color:new X,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}function pv(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var mv=0;function hv(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function gv(e){let t=new fv,n=pv(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new K);let i=new K,a=new Y,o=new Y;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(hv);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=mv++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function _v(e){let t=new gv(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function vv(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new _v(e),t.set(n,[a])):r>=i.length?(a=new _v(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var yv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}
`,bv=`
uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;

#include <packing>

void main() {

	const float samples = float( VSM_SAMPLES );

	float mean = 0.0;
	float squared_mean = 0.0;

	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {

		float uvOffset = uvStart + i * uvStride;

		#ifdef HORIZONTAL_PASS

			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;

		#else

			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;

		#endif

	}

	mean = mean / samples;
	squared_mean = squared_mean / samples;

	float std_dev = sqrt( squared_mean - mean * mean );

	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );

}
`;function xv(e,t,n){let r=new mf,i=new G,a=new G,o=new yo,s=new op({depthPacking:ia}),c=new sp,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new nd({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new G},radius:{value:4}},vertexShader:yv,fragmentShader:bv}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ou;m.setAttribute(`position`,new Sl(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new vu(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==3&&this.type===3,m=_===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:mn,magFilter:mn};d.map!==null&&d.map.dispose(),d.map=new xo(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let g=d.getViewportCount();for(let e=0;e<g;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),b(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new xo(i.x,i.y)),f.uniforms.shadow_pass.value=n.map.texture,f.uniforms.resolution.value=n.mapSize,f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=y(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)b(c[e],i,a,o,s)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var Sv={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function Cv(e,t){let n=new function(){let t=!1,n=new yo,r=null,i=new yo(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ae(e.DEPTH_TEST):oe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Sv[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ae(e.STENCIL_TEST):oe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new X(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(j)[1]),k=A>=1);let M=null,N={},ee=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new yo().fromArray(ee),P=new yo().fromArray(te);function re(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ie={};ie[e.TEXTURE_2D]=re(e.TEXTURE_2D,e.TEXTURE_2D,1),ie[e.TEXTURE_CUBE_MAP]=re(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ie[e.TEXTURE_2D_ARRAY]=re(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ie[e.TEXTURE_3D]=re(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ae(e.DEPTH_TEST),r.setFunc(3),F(!1),ue(1),ae(e.CULL_FACE),le(0);function ae(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function oe(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let se={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};se[103]=e.MIN,se[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(oe(e.BLEND),f=!1);else if(f===!1&&(ae(e.BLEND),f=!0),t!==5){if(t!==p||u!==S){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:console.error(`THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:console.error(`THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,b.set(0,0,0),x=0,p=t,S=u}}else a||=n,o||=r,s||=i,(n!==m||a!==_)&&(e.blendEquationSeparate(se[n],se[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),h=r,g=i,v=o,y=s),(c.equals(b)===!1||l!==x)&&(e.blendColor(c.r,c.g,c.b,l),b.copy(c),x=l),p=t,S=!1}function F(t){C!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),C=t)}function ue(t){t===0?oe(e.CULL_FACE):(ae(e.CULL_FACE),t!==w&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),w=t}function de(t,n,r){t?(ae(e.POLYGON_OFFSET_FILL),(E!==n||D!==r)&&(e.polygonOffset(n,r),E=n,D=r)):oe(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ae,disable:oe,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?oe(e.CULL_FACE):ae(e.CULL_FACE);let o=t.side===1;a&&(o=!o),F(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),de(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ae(e.SAMPLE_ALPHA_TO_COVERAGE):oe(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:F,setCullFace:ue,setLineWidth:function(t){t!==T&&(k&&e.lineWidth(t),T=t)},setPolygonOffset:de,setScissorTest:function(t){t?ae(e.SCISSOR_TEST):oe(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+O-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ie[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))},viewport:function(t){P.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),P.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},M=null,N={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new X(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,ne.set(0,0,e.canvas.width,e.canvas.height),P.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function wv(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new G,u=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function m(e,t){return p?new OffscreenCanvas(e,t):to(`canvas`)}function h(e,t,n){let r=1,i=I(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);d===void 0&&(d=m(n,a));let o=t?m(n,a):d;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function g(e){return e.generateMipmaps}function _(t){e.generateMipmap(t)}function v(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function y(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(s=e.R11F_G11F_B10F)),r===e.RGBA){let t=o?sa:J.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function b(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function x(e,t){return g(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function S(e){let t=e.target;t.removeEventListener(`dispose`,S),w(t),t.isVideoTexture&&u.delete(t)}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),E(t)}function w(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=f.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&T(e),Object.keys(i).length===0&&f.delete(n)}r.remove(e)}function T(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=f.get(i);delete a[n.__cacheKey],o.memory.textures--}function E(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let D=0;function O(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function k(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{P(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let A={[dn]:e.REPEAT,[fn]:e.CLAMP_TO_EDGE,[pn]:e.MIRRORED_REPEAT},j={[mn]:e.NEAREST,[hn]:e.NEAREST_MIPMAP_NEAREST,[gn]:e.NEAREST_MIPMAP_LINEAR,[_n]:e.LINEAR,[vn]:e.LINEAR_MIPMAP_NEAREST,[yn]:e.LINEAR_MIPMAP_LINEAR},M={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function N(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,A[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,A[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,A[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,j[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,j[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,M[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ee(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,S));let i=n.source,a=f.get(i);a===void 0&&(a={},f.set(i,a));let s=O(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&T(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function te(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ne(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=te(n.start,r.width,4),c=te(t.start,r.width,4);n.start<=i+1&&a===c&&te(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=e.getParameter(e.UNPACK_ROW_LENGTH),l=e.getParameter(e.UNPACK_SKIP_PIXELS),u=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;e.pixelStorei(e.UNPACK_SKIP_PIXELS,u),e.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,c),e.pixelStorei(e.UNPACK_SKIP_PIXELS,l),e.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function P(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ee(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=J.getPrimaries(J.workingColorSpace),r=o.colorSpace===``?null:J.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=h(o.image,!1,i.maxTextureSize);p=de(o,p);let m=a.convert(o.format,o.colorSpace),v=a.convert(o.type),S=y(o.internalFormat,m,v,o.colorSpace,o.isVideoTexture);N(c,o);let C,w=o.mipmaps,T=o.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=x(o,p);if(o.isDepthTexture)S=b(o.format===lr,o.type),E&&(T?n.texStorage2D(e.TEXTURE_2D,1,S,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,null));else if(o.isDataTexture){if(w.length>0){T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data);o.generateMipmaps=!1}else T?(E&&n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height),D&&ne(o,p,m,v)):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){T&&E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,w[0].width,w[0].height,p.depth);for(let t=0,r=w.length;t<r;t++)if(C=w[t],o.format!==1023){if(m!==null){if(T){if(D){if(o.layerUpdates.size>0){let r=ch(C.width,C.height,o.format,o.type);for(let i of o.layerUpdates){let a=C.data.subarray(i*r/C.data.BYTES_PER_ELEMENT,(i+1)*r/C.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,C.width,C.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,C.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,C.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,v,C.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,m,v,C.data)}else{T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,C.data):n.compressedTexImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,C.data)}}else if(o.isDataArrayTexture){if(T){if(E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,p.width,p.height,p.depth),D){if(o.layerUpdates.size>0){let t=ch(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,v,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,S,p.width,p.height,p.depth,0,m,v,p.data)}else if(o.isData3DTexture)T?(E&&n.texStorage3D(e.TEXTURE_3D,O,S,p.width,p.height,p.depth),D&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)):n.texImage3D(e.TEXTURE_3D,0,S,p.width,p.height,p.depth,0,m,v,p.data);else if(o.isFramebufferTexture){if(E){if(T)n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<O;i++)n.texImage2D(e.TEXTURE_2D,i,S,t,r,0,m,v,null),t>>=1,r>>=1}}}else if(w.length>0){if(T&&E){let t=I(w[0]);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,v,C):n.texImage2D(e.TEXTURE_2D,t,S,m,v,C);o.generateMipmaps=!1}else if(T){if(E){let t=I(p);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,v,p)}else n.texImage2D(e.TEXTURE_2D,0,S,m,v,p);g(o)&&_(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function re(t,o,s){if(o.image.length!==6)return;let c=ee(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=J.getPrimaries(J.workingColorSpace),r=o.colorSpace===``?null:J.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=h(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=de(o,m[e]);let v=m[0],b=a.convert(o.format,o.colorSpace),S=a.convert(o.type),C=y(o.internalFormat,b,S,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=x(o,v),O;if(N(e.TEXTURE_CUBE_MAP,o),f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,v.width,v.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,b,S,i.data):b===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=I(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,b,S,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,b,S,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,b,S,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,b,S,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,b,S,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,b,S,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,b,S,i.image[t])}}}g(o)&&_(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ie(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=y(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ue(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,F(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ae(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=b(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=F(n);ue(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=y(o.internalFormat,c,l,o.colorSpace),d=F(n);r&&ue(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):ue(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function oe(t,i){if(i&&i.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=r.get(i.depthTexture);a.__renderTarget=i,a.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),k(i.depthTexture,0);let o=a.__webglTexture,c=F(i);if(i.depthTexture.format===1026)ue(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0);else if(i.depthTexture.format===1027)ue(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function se(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);let e=t.texture.mipmaps;e&&e.length>0?oe(i.__webglFramebuffer[0],t):oe(i.__webglFramebuffer,t)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ae(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ae(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ce=[],le=[];function F(e){return Math.min(i.maxSamples,e.samples)}function ue(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function de(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(J.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function I(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=D;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),D+=1,e},this.resetTextureUnits=function(){D=0},this.setTexture2D=k,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?P(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?P(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?re(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ie(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&se(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,C);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ue(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=y(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=F(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ae(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),N(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ie(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ie(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);g(i)&&_(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),N(c,a),ie(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),g(a)&&_(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),N(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ie(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ie(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);g(i)&&_(r),n.unbindTexture()}t.depthBuffer&&se(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(g(a)){let t=v(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),_(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ue(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ce.length=0,le.length=0,ce.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(ce.push(l),le.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,le)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ce))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=se,this.setupFrameBufferTexture=ie,this.useMultisampledRTT=ue}function Tv(e,t){return{convert:function(n,r=``){let i,a=J.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var Ev=class{enabled=!1;isPresenting=!1;addEventListener(){}removeEventListener(){}setAnimationLoop(){}getEnvironmentBlendMode(){return`opaque`}dispose(){}},ey=new oc,ty=new Y;function ny(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,ey.copy(o),ey.x*=-1,ey.y*=-1,ey.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(ey.y*=-1,ey.z*=-1),e.envMapRotation.value.setFromMatrix4(ty.makeRotationFromEuler(ey)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,Tu(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isMeshBasicMaterial||c.isMeshLambertMaterial?r(e,c):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function ry(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(d(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=p(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=p(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function m(t){let n=t.target;n.removeEventListener(`dispose`,m);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(f(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,m));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var iy=class{constructor(e={}){let{canvas:t=no(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);f=n.getContextAttributes().alpha}else f=a;let p=new Uint32Array(4),m=new Int32Array(4),h=null,g=null,_=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let y=this,b=!1;this._outputColorSpace=aa;let x=0,S=0,C=null,w=-1,T=null,E=new yo,D=new yo,O=null,k=new X(0),A=0,j=t.width,M=t.height,N=1,ee=null,te=null,ne=new yo(0,0,j,M),P=new yo(0,0,j,M),re=!1,ie=new mf,ae=!1,oe=!1,se=new Y,ce=new K,le=new yo,F={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ue=!1;function de(){return C===null?N:1}let I=n;function fe(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r180`),t.addEventListener(`webglcontextlost`,ct,!1),t.addEventListener(`webglcontextrestored`,lt,!1),t.addEventListener(`webglcontextcreationerror`,ut,!1),I===null){let t=`webgl2`;if((I=fe(t,e))===null)throw fe(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let L,pe,R,me,z,B,he,ge,_e,ve,ye,be,xe,Se,Ce,we,Te,Ee,et,tt,nt,rt,it,at;function ot(){L=new _g(I),L.init(),rt=new Tv(I,L),pe=new yh(I,L,e,rt),R=new Cv(I,L),pe.reversedDepthBuffer&&d&&R.buffers.depth.setReversed(!0),me=new bg(I),z=new sv,B=new wv(I,L,R,z,pe,rt,me),he=new xh(y),ge=new gg(y),_e=new dh(I),it=new _h(I,_e),ve=new vg(I,_e,me,it),ye=new Sg(I,ve,_e,me),et=new xg(I,pe,B),we=new bh(z),be=new ov(y,he,ge,L,pe,it,we),xe=new ny(y,z),Se=new dv,Ce=new vv(L),Ee=new gh(y,he,ge,R,ye,f,s),Te=new xv(y,ye,pe),at=new ry(I,me,pe,R),tt=new vh(I,L,me),nt=new yg(I,L,me),me.programs=be.programs,y.capabilities=pe,y.extensions=L,y.properties=z,y.renderLists=Se,y.shadowMap=Te,y.state=R,y.info=me}ot();let st=new Ev(y,I);this.xr=st,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=L.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=L.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return N},this.setPixelRatio=function(e){e!==void 0&&(N=e,this.setSize(j,M,!1))},this.getSize=function(e){return e.set(j,M)},this.setSize=function(e,n,r=!0){st.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(j=e,M=n,t.width=Math.floor(e*N),t.height=Math.floor(n*N),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(j*N,M*N).floor()},this.setDrawingBufferSize=function(e,n,r){j=e,M=n,N=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(E)},this.getViewport=function(e){return e.copy(ne)},this.setViewport=function(e,t,n,r){e.isVector4?ne.set(e.x,e.y,e.z,e.w):ne.set(e,t,n,r),R.viewport(E.copy(ne).multiplyScalar(N).round())},this.getScissor=function(e){return e.copy(P)},this.setScissor=function(e,t,n,r){e.isVector4?P.set(e.x,e.y,e.z,e.w):P.set(e,t,n,r),R.scissor(D.copy(P).multiplyScalar(N).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(e){R.setScissorTest(re=e)},this.setOpaqueSort=function(e){ee=e},this.setTransparentSort=function(e){te=e},this.getClearColor=function(e){return e.copy(Ee.getClearColor())},this.setClearColor=function(){Ee.setClearColor(...arguments)},this.getClearAlpha=function(){return Ee.getClearAlpha()},this.setClearAlpha=function(){Ee.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(C!==null){let t=C.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=C.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=Ee.getClearColor(),r=Ee.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(p[0]=i,p[1]=a,p[2]=o,p[3]=r,I.clearBufferuiv(I.COLOR,0,p)):(m[0]=i,m[1]=a,m[2]=o,m[3]=r,I.clearBufferiv(I.COLOR,0,m))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ct,!1),t.removeEventListener(`webglcontextrestored`,lt,!1),t.removeEventListener(`webglcontextcreationerror`,ut,!1),Ee.dispose(),Se.dispose(),Ce.dispose(),z.dispose(),he.dispose(),ge.dispose(),ye.dispose(),it.dispose(),at.dispose(),be.dispose(),st.dispose(),st.removeEventListener(`sessionstart`,mt),st.removeEventListener(`sessionend`,ht),gt.stop()};function ct(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),b=!0}function lt(){console.log(`THREE.WebGLRenderer: Context Restored.`),b=!1;let e=me.autoReset,t=Te.enabled,n=Te.autoUpdate,r=Te.needsUpdate,i=Te.type;ot(),me.autoReset=e,Te.enabled=t,Te.autoUpdate=n,Te.needsUpdate=r,Te.type=i}function ut(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function dt(e){let t=e.target;t.removeEventListener(`dispose`,dt),function(e){(function(e){let t=z.get(e).programs;t!==void 0&&(t.forEach(function(e){be.releaseProgram(e)}),e.isShaderMaterial&&be.releaseShaderCache(e))})(e),z.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=F);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=Tt(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=ve.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;it.setup(i,r,s,n,c);let h,g=tt;if(c!==null&&(h=_e.get(c),(g=nt).setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*de()),g.setMode(I.LINES)):g.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*de()),i.isLineSegments?g.setMode(I.LINES):i.isLineLoop?g.setMode(I.LINE_LOOP):g.setMode(I.LINE_STRIP)}else i.isPoints?g.setMode(I.POINTS):i.isSprite&&g.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)io(`THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.`),g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(L.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?_e.get(c).bytesPerElement:1,o=z.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ft(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,St(e,t,n),e.side=0,e.needsUpdate=!0,St(e,t,n),e.side=2):St(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),g=Ce.get(n),g.init(t),v.push(g),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),g.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];ft(a,n,e),r.add(a)}else ft(t,n,e),r.add(t)}}),g=v.pop(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){z.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}L.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let pt=null;function mt(){gt.stop()}function ht(){gt.start()}let gt=new uh;gt.setAnimationLoop(function(e){pt&&pt(e)}),typeof self<`u`&&gt.setContext(self),this.setAnimationLoop=function(e){pt=e,st.setAnimationLoop(e),e===null?gt.stop():gt.start()},st.addEventListener(`sessionstart`,mt),st.addEventListener(`sessionend`,ht),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(b===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(st.cameraAutoUpdate===!0&&st.updateCamera(t),t=st.getCamera()),e.isScene===!0&&e.onBeforeRender(y,e,t,C),g=Ce.get(e,v.length),g.init(t),v.push(g),se.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ie.setFromProjectionMatrix(se,fa,t.reversedDepth),oe=this.localClippingEnabled,ae=we.init(this.clippingPlanes,oe),h=Se.get(e,_.length),h.init(),_.push(h),st.enabled===!0&&st.isPresenting===!0){let e=y.xr.getDepthSensingMesh();e!==null&&_t(e,t,-1/0,y.sortObjects)}_t(e,t,0,y.sortObjects),h.finish(),y.sortObjects===!0&&h.sort(ee,te),(ue=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1)&&Ee.addToRenderList(h,e),this.info.render.frame++,ae===!0&&we.beginShadows();let n=g.state.shadowsArray;Te.render(n,e,t),ae===!0&&we.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=h.opaque,i=h.transmissive;if(g.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)yt(r,i,e,n[t]);ue&&Ee.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];vt(h,e,r,r.viewport)}}else i.length>0&&yt(r,i,e,t),ue&&Ee.render(e),vt(h,e,t);C!==null&&S===0&&(B.updateMultisampleRenderTarget(C),B.updateRenderTargetMipmap(C)),e.isScene===!0&&e.onAfterRender(y,e,t),it.resetDefaultState(),w=-1,T=null,v.pop(),v.length>0?(g=v[v.length-1],ae===!0&&we.setGlobalState(y.clippingPlanes,g.state.camera)):g=null,_.pop(),h=_.length>0?_[_.length-1]:null};function _t(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)g.pushLight(e),e.castShadow&&g.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||ie.intersectsSprite(e)){r&&le.setFromMatrixPosition(e.matrixWorld).applyMatrix4(se);let t=ye.update(e),i=e.material;i.visible&&h.push(e,t,i,n,le.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||ie.intersectsObject(e))){let t=ye.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),le.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),le.copy(e.boundingSphere.center)),le.applyMatrix4(e.matrixWorld).applyMatrix4(se)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&h.push(e,t,s,n,le.z,o)}}else i.visible&&h.push(e,t,i,n,le.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)_t(i[e],t,n,r)}function vt(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;g.setupLightsView(n),ae===!0&&we.setGlobalState(y.clippingPlanes,n),r&&R.viewport(E.copy(r)),i.length>0&&bt(i,t,n),a.length>0&&bt(a,t,n),o.length>0&&bt(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function yt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[r.id]===void 0&&(g.state.transmissionRenderTarget[r.id]=new xo(1,1,{generateMipmaps:!0,type:L.has(`EXT_color_buffer_half_float`)||L.has(`EXT_color_buffer_float`)?er:bn,minFilter:yn,samples:4,stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:J.workingColorSpace}));let a=g.state.transmissionRenderTarget[r.id],o=r.viewport||E;a.setSize(o.z*y.transmissionResolutionScale,o.w*y.transmissionResolutionScale);let s=y.getRenderTarget(),c=y.getActiveCubeFace(),l=y.getActiveMipmapLevel();y.setRenderTarget(a),y.getClearColor(k),(A=y.getClearAlpha())<1&&y.setClearColor(0xffffff,.5),y.clear(),ue&&Ee.render(n);let u=y.toneMapping;y.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),g.setupLightsView(r),ae===!0&&we.setGlobalState(y.clippingPlanes,r),bt(e,n,r),B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a),L.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,xt(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a))}y.setRenderTarget(s,c,l),y.setClearColor(k,A),d!==void 0&&(r.viewport=d),y.toneMapping=u}function bt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=a.group,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&xt(o,t,n,s,l,c)}}function xt(e,t,n,r,i,a){e.onBeforeRender(y,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(y,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=2):y.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(y,t,n,r,i,a)}function St(e,t,n){t.isScene!==!0&&(t=F);let r=z.get(e),i=g.state.lights,a=g.state.shadowsArray,o=i.state.version,s=be.getParameters(e,i.state,a,t,n),c=be.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?ge:he).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,dt),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return wt(e,s),u}else s.uniforms=be.getUniforms(e),e.onBeforeCompile(s,y),u=be.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=we.uniform),wt(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function Ct(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=n0.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function wt(e,t){let n=z.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Tt(e,t,n,r,i){t.isScene!==!0&&(t=F),B.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=C===null?y.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:oa,c=(r.isMeshStandardMaterial?ge:he).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(m=y.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=h===void 0?0:h.length,v=z.get(r),b=g.state.lights;if(ae===!0&&(oe===!0||e!==T)){let t=e===T&&r.id===w;we.setState(r,e,t)}let x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version?x=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==we.numPlanes||v.numIntersection!==we.numIntersection)?x=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==_&&(x=!0):x=!0:x=!0:x=!0:(x=!0,v.__version=r.version);let S=v.currentProgram;x===!0&&(S=St(r,t,i));let E=!1,D=!1,O=!1,k=S.getUniforms(),A=v.uniforms;if(R.useProgram(S.program)&&(O=D=E=!0),r.id!==w&&(w=r.id,D=!0),E||T!==e){R.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),k.setValue(I,`projectionMatrix`,e.projectionMatrix),k.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(I,ce.setFromMatrixPosition(e.matrixWorld)),pe.logarithmicDepthBuffer&&k.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),T!==e&&(T=e,O=D=!0)}if(i.isSkinnedMesh){k.setOptional(I,i,`bindMatrix`),k.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(I,`boneTexture`,e.boneTexture,B))}i.isBatchedMesh&&(k.setOptional(I,i,`batchingTexture`),k.setValue(I,`batchingTexture`,i._matricesTexture,B),k.setOptional(I,i,`batchingIdTexture`),k.setValue(I,`batchingIdTexture`,i._indirectTexture,B),k.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(I,`batchingColorTexture`,i._colorsTexture,B));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&et.update(i,n,S),(D||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(I,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),D&&(k.setValue(I,`toneMappingExposure`,y.toneMappingExposure),v.needsLights&&Et(A,O),a&&r.fog===!0&&xe.refreshFogUniforms(A,a),xe.refreshMaterialUniforms(A,r,N,M,g.state.transmissionRenderTarget[e.id]),n0.upload(I,Ct(v),A,B)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(n0.upload(I,Ct(v),A,B),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(I,`center`,i.center),k.setValue(I,`modelViewMatrix`,i.modelViewMatrix),k.setValue(I,`normalMatrix`,i.normalMatrix),k.setValue(I,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];at.update(n,S),at.bind(n,S)}}return S}function Et(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return x},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(e,t,n){let r=z.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),z.get(e.texture).__webglTexture=t,z.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=z.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0};let en=I.createFramebuffer();this.setRenderTarget=function(e,t=0,n=0){C=e,x=t,S=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=z.get(e);if(s.__useDefaultFramebuffer!==void 0)R.bindFramebuffer(I.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)B.setupRenderTarget(e);else if(s.__hasExternalTextures)B.rebindTextures(e,z.get(e.texture).__webglTexture,z.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&z.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);B.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=z.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&B.useMultisampledRTT(e)===!1?z.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,E.copy(e.viewport),D.copy(e.scissor),O=e.scissorTest}else E.copy(ne).multiplyScalar(N).floor(),D.copy(P).multiplyScalar(N).floor(),O=re;if(n!==0&&(i=en),R.bindFramebuffer(I.FRAMEBUFFER,i)&&r&&R.drawBuffers(e,i),R.viewport(E),R.scissor(D),R.setScissorTest(O),a){let r=z.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=t;for(let t=0;t<e.textures.length;t++){let i=z.get(e.textures[t]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=z.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}w=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){R.bindFramebuffer(I.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;if(!pe.textureFormatReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!pe.textureTypeReadable(l)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&(e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s),I.readPixels(t,n,r,i,rt.convert(c),rt.convert(l),a))}finally{let e=C===null?null:z.get(C).__webglFramebuffer;R.bindFramebuffer(I.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){R.bindFramebuffer(I.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;if(!pe.textureFormatReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!pe.textureTypeReadable(u))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let d=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,d),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s),I.readPixels(t,n,r,i,rt.convert(l),rt.convert(u),0);let f=C===null?null:z.get(C).__webglFramebuffer;R.bindFramebuffer(I.FRAMEBUFFER,f);let p=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await ao(I,p,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,d),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.deleteBuffer(d),I.deleteSync(p),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;B.setTexture2D(e,0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()};let tn=I.createFramebuffer(),nn=I.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=null){a===null&&(i===0?a=0:(io(`WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.`),a=i,i=0));let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=rt.convert(t.format),_=rt.convert(t.type),v;t.isData3DTexture?(B.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(B.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(B.setTexture2D(t,0),v=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(I.UNPACK_ROW_LENGTH),b=I.getParameter(I.UNPACK_IMAGE_HEIGHT),x=I.getParameter(I.UNPACK_SKIP_PIXELS),S=I.getParameter(I.UNPACK_SKIP_ROWS),C=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,l),I.pixelStorei(I.UNPACK_SKIP_ROWS,u),I.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=z.get(e),r=z.get(t),h=z.get(n.__renderTarget),g=z.get(r.__renderTarget);R.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,z.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,z.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,o,s,f,p,o,s,I.DEPTH_BUFFER_BIT,I.NEAREST);R.bindFramebuffer(I.READ_FRAMEBUFFER,null),R.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||z.has(e)){let n=z.get(e),r=z.get(t);R.bindFramebuffer(I.READ_FRAMEBUFFER,tn),R.bindFramebuffer(I.DRAW_FRAMEBUFFER,nn);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,o,s,f,p,o,s,I.COLOR_BUFFER_BIT,I.NEAREST);R.bindFramebuffer(I.READ_FRAMEBUFFER,null),R.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(I.UNPACK_ROW_LENGTH,y),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(I.UNPACK_SKIP_PIXELS,x),I.pixelStorei(I.UNPACK_SKIP_ROWS,S),I.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&I.generateMipmap(v),R.unbindTexture()},this.initRenderTarget=function(e){z.get(e).__webglFramebuffer===void 0&&B.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?B.setTextureCube(e,0):e.isData3DTexture?B.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?B.setTexture2DArray(e,0):B.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){x=0,S=0,C=null,R.reset(),it.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return fa}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=J._getDrawingBufferColorSpace(e),t.unpackColorSpace=J._getUnpackColorSpace()}},ay=new WeakMap,oy=class extends iy{constructor(e){super(e),ay.set(e.canvas,this);let t=this.render.bind(this);this.render=(e,n)=>{if(!this.present)return t(e,n);this.present(e,n,(r=n,i=e)=>t(i,r))}}};function sy(e,t){return e.set(t>>16,t>>8&255,t&255).divideScalar(255)}var cy=class{source;lights;scene=new md;camera=new rd;uniforms={frame:{value:null},lights:{value:null},count:{value:0},size:{value:new G},ambient:{value:new K},tint:{value:new K},darkness:{value:0},glow:{value:0},vignette:{value:0},linearTarget:{value:!1}};quad=new vu(new rp(2,2),new nd({uniforms:this.uniforms,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`varying vec2 coord;
      void main(){ coord=uv; gl_Position=vec4(position.xy,0.,1.); }`,fragmentShader:`
      uniform sampler2D frame, lights;
      uniform vec3 tint,ambient;
      uniform float darkness,vignette,glow;
      uniform vec2 size;
      uniform int count;
      uniform bool linearTarget;
      varying vec2 coord;
      void main(){
        vec4 src=texture2D(frame,coord);
        if(linearTarget) src=sRGBTransferOETF(src);
        vec2 p=vec2(coord.x,1.-coord.y)*size;
        float shade=darkness;
        vec3 emission=vec3(0.);
        for(int i=0;i<count;i++){
          vec4 light=texelFetch(lights,ivec2(0,i),0);
          float d=distance(p,light.xy)/light.z;
          shade*=1.-light.w*max(0.,1.-d);
          if(d<.65) emission+=texelFetch(lights,ivec2(1,i),0).rgb*.22*light.w;
        }
        vec3 c=clamp(mix(src.rgb,ambient,shade)+emission,0.,1.);
        float r=min(size.x,size.y);
        float edge=clamp((length(p-.5*size)-.25*r)/(.72*max(size.x,size.y)-.25*r),0.,1.);
        c=clamp(c*tint*(1.+glow),0.,1.)*(1.-.85*vignette*edge);
        gl_FragColor=vec4(c,src.a);
        if(linearTarget) gl_FragColor=sRGBTransferEOTF(gl_FragColor);
      }`}));constructor(){this.quad.frustumCulled=!1,this.scene.add(this.quad)}draw(e,t){let n=t.effects,r=this.uniforms,i=e.getRenderTarget();if(!i&&e.getContext().getContextAttributes()?.alpha===!1)throw Error(`Screen effects require an RGBA WebGL2 context`);let{width:a,height:o}=i??e.domElement;this.source&&this.source.image.width===a&&this.source.image.height===o||(this.source?.dispose(),this.source=new tp(a,o));let s=n.lights??[];if(s.length>e.capabilities.maxTextureSize)throw RangeError(`Too many lights`);if(!this.lights||this.lights.image.height<s.length){this.lights?.dispose();let e=Math.max(1,s.length);this.lights=new nf(new Float32Array(e*8),2,e,sr,En),this.lights.needsUpdate=!0}let c=this.lights.image.data;s.forEach(({x:e,y:t,radius:n,intensity:r,color:i},a)=>{c.set([e,t,n,r,(i>>16)/255,(i>>8&255)/255,(i&255)/255,1],8*a)}),s.length&&(this.lights.needsUpdate=!0),r.linearTarget.value=!!i,r.frame.value=this.source,r.lights.value=this.lights,r.count.value=s.length,r.size.value.set(t.width,t.height),sy(r.ambient.value,n.ambient??329748),sy(r.tint.value,n.tint??0xffffff),r.darkness.value=n.darkness??0,r.glow.value=n.glow??0,r.vignette.value=n.vignette??0,e.state.activeTexture(e.getContext().TEXTURE0),e.copyFramebufferToTexture(this.source);let l=e.autoClear;e.autoClear=!1;try{e.render(this.scene,this.camera)}finally{e.autoClear=l}}dispose(){this.source?.dispose(),this.lights?.dispose(),this.quad.geometry.dispose(),this.quad.material.dispose()}},ly=class{mesh=new vu(new ou,new vl({transparent:!0,vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,side:2,forceSinglePass:!0}));capacity=0;count=0;tint=new X;constructor(){this.mesh.frustumCulled=!1,this.mesh.material.onBeforeCompile=e=>{e.vertexShader=`attribute vec4 coverage, clipA, clipB; flat out vec4 boundsA, boundsB; varying vec4 mask; varying vec2 point;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
mask=coverage; boundsA=clipA; boundsB=clipB; point=position.xy;`),e.fragmentShader=`flat in vec4 boundsA, boundsB; varying vec2 point; varying vec4 mask;
`+e.fragmentShader.replace(`#include <map_fragment>`,`
          #ifdef CANVAS_UPLOAD
            vec4 texel = texture2D(map, vMapUv);
            if (texel.a > 0.) texel.rgb /= texel.a;
            diffuseColor *= sRGBTransferEOTF(texel);
          #else
            #include <map_fragment>
          #endif
        `).replace(`#include <opaque_fragment>`,`
          if(mask.z != 0.){
            float r=length(mask.xy);
            float d=abs(mask.z)-r;
            if(mask.w>0.) d=min(d,mask.w-d);
            diffuseColor.a*=clamp(.5+sign(mask.z)*d/max(fwidth(r),.0001),0.,1.);
          }
          vec2 clipQuad[4]=vec2[4](boundsA.xy,boundsA.zw,boundsB.xy,boundsB.zw);
          bool pos=false,neg=false;
          for(int i=0;i<4;i++){
            vec2 a=clipQuad[i], b=clipQuad[(i+1)%4];
            float crossZ=(b.x-a.x)*(point.y-a.y)-(b.y-a.y)*(point.x-a.x);
            pos=pos||crossZ>0.; neg=neg||crossZ<0.;
          }
          if(pos&&neg) discard;
          #include <opaque_fragment>
        `)}}blend;begin(e,t,n){this.blend=n,this.count=0,this.mesh.renderOrder=t;let r=this.mesh.material;!!r.map!=!!e&&(r.needsUpdate=!0),r.defines??={};let i=e?.colorSpace===``;i!==!!r.defines.CANVAS_UPLOAD&&(i?r.defines.CANVAS_UPLOAD=1:delete r.defines.CANVAS_UPLOAD,r.needsUpdate=!0),r.map=e,r.blending=n===`multiply`?5:n===`additive`?2:1,r.blendSrc=208,r.blendDst=205,r.blendSrcAlpha=201,r.premultipliedAlpha!==(n===`multiply`)&&(r.premultipliedAlpha=n===`multiply`,r.needsUpdate=!0)}append(e){let{x:t,y:n,width:r,height:i,clip:a,crop:o,image:s}=e,c=a?Math.max(t,a[0]):t,l=a?Math.max(n,a[1]):n,u=a?Math.min(t+r,a[0]+a[2]):t+r,d=a?Math.min(n+i,a[1]+a[3]):n+i;if(c>=u||l>=d)return;this.count===this.capacity&&this.grow();let{position:f,uv:p,color:m}=this.mesh.geometry.attributes,h=this.count++*4;f.setXYZ(h,c,l,0),f.setXYZ(h+1,c,d,0),f.setXYZ(h+2,u,d,0),f.setXYZ(h+3,u,l,0);let{coverage:g,clipA:_,clipB:v}=this.mesh.geometry.attributes,y=e.polygon;for(let t=h;t<h+4;t++){y?(_.setXYZW(t,y[0],y[1],y[2],y[3]),v.setXYZW(t,y[4],y[5],y[6],y[7])):(_.setXYZW(t,0,0,0,0),v.setXYZW(t,0,0,0,0));let n=e.circle;n?g.setXYZW(t,f.getX(t)-n[0],f.getY(t)-n[1],n[2],n[3]):g.setXYZW(t,0,0,0,0)}if(e.transform){let t=e.transform,n=t[0],r=t[1],i=t[2],a=t[3],o=t[4],s=t[5];for(let e=h;e<h+4;e++){let t=f.getX(e),c=f.getY(e);f.setXY(e,n*t+i*c+o,r*t+a*c+s)}}let b=s&&`naturalWidth`in s?s.naturalWidth:s?.width??1,x=s&&`naturalHeight`in s?s.naturalHeight:s?.height??1,S=o?.[0]??0,C=o?.[1]??0,w=o?.[2]??b,T=o?.[3]??x,E=(S+(c-t)/r*w)/b,D=(S+(u-t)/r*w)/b,O=(C+(l-n)/i*T)/x,k=(C+(d-n)/i*T)/x;p.setXY(h,E,O),p.setXY(h+1,E,k),p.setXY(h+2,D,k),p.setXY(h+3,D,O),this.tint.setHex(e.color??0xffffff);for(let t=h;t<h+4;t++)m.setXYZW(t,this.tint.r,this.tint.g,this.tint.b,e.opacity??1)}grow(){this.capacity=Math.max(2,this.capacity*2);let e=new ou,t=this.mesh.geometry;for(let[n,r]of[[`position`,3],[`color`,4],[`coverage`,4],[`clipA`,4],[`clipB`,4],[`uv`,2]]){let i=new Float32Array(4*r*this.capacity);t.attributes[n]&&i.set(t.attributes[n].array),e.setAttribute(n,new Sl(i,r).setUsage(da))}let n=new Uint32Array(6*this.capacity);for(let e=0;e<this.capacity;e++){let t=4*e;n.set([t,t+1,t+2,t,t+2,t+3],6*e)}e.setIndex(new Sl(n,1)),this.mesh.geometry=e,t.dispose()}finish(){let e=this.mesh.geometry;this.mesh.visible=this.count>0,e.setDrawRange(0,6*this.count);let{position:t,color:n,coverage:r,uv:i,clipA:a,clipB:o}=e.attributes;a.needsUpdate=o.needsUpdate=!0,t.needsUpdate=n.needsUpdate=r.needsUpdate=i.needsUpdate=!0}dispose(){this.mesh.removeFromParent(),this.mesh.geometry.dispose(),this.mesh.material.dispose()}},uy=class{renderer;scene=new md;camera=new cm(0,1,0,1,0,2);batches=[];linearKeys=new WeakMap;textures=new Map;used=new Set;targets=new Map;surfaces=new Map;ray=new eh;worldCamera;cursor=0;effects;constructor(e){this.renderer=e,this.camera.position.z=1}texture(e){if(!e.image&&e.text===void 0)return null;let t=e.image??JSON.stringify([e.text,e.font,e.width,e.height,e.smoothing]);e.image&&e.smoothing&&(t=this.linearKeys.get(e.image)??{},this.linearKeys.set(e.image,t));let n=!this.used.has(t);this.used.add(t);let r=this.textures.get(t);if(r){if(e.dynamic&&e.image&&n){let t=e.image;(r.userData.width!==t.width||r.userData.height!==t.height)&&r.dispose(),r.needsUpdate=!0}return e.image&&(r.userData.width=e.image.width,r.userData.height=e.image.height),r}let i=e.image;if(!i){let t=this.renderer.domElement.ownerDocument.createElement(`canvas`);t.width=Math.ceil(e.width),t.height=Math.ceil(e.height);let n=t.getContext(`2d`);if(!n)throw Error(`Cannot rasterize text`);n.font=e.font??`16px sans-serif`,n.fillStyle=`#fff`,n.textBaseline=`middle`,n.fillText(e.text,0,t.height/2,t.width),i=t}let a=new vo(i);return a.userData.width=i.width,a.userData.height=i.height,a.flipY=!1,a.premultiplyAlpha=!!e.dynamic&&!e.smoothing,a.colorSpace=a.premultiplyAlpha?``:aa,a.generateMipmaps=!1,a.magFilter=a.minFilter=e.smoothing?_n:mn,a.needsUpdate=!0,this.textures.set(t,a),a}draw(e){let t=this.cursor,n;for(let t of e.items){if(!t.width||!t.height||t.opacity===0)continue;let e=this.texture(t);n&&n.mesh.material.map===e&&n.blend===(t.blend??`normal`)||((n=this.batches[this.cursor]??=new ly).begin(e,this.cursor++,t.blend??`normal`),this.scene.add(n.mesh)),n.append(t)}for(let e=t;e<this.cursor;e++)this.batches[e].finish();this.camera.right=e.width,this.camera.bottom=e.height,this.camera.updateProjectionMatrix();try{this.renderer.render(this.scene,this.camera)}finally{this.scene.clear()}e.effects&&(this.effects??=new cy).draw(this.renderer,e)}pick(e,t,n){if(!this.worldCamera||!this.surfaces.size||!(e>=0&&e<=1&&t>=0&&t<=1))return null;this.ray.setFromCamera(new G(2*e-1,1-2*t),this.worldCamera);let r=this.ray.intersectObjects(n.children,!0).find(e=>e.object instanceof vu&&e.object.visible);if(!r?.uv)return null;let i=this.surfaces.get(r.object);if(!i)return null;let a=this.targets.get(i);return{node:i,x:r.uv.x*a.width,y:(1-r.uv.y)*a.height}}screen(e,t){let n=this.targets.get(e.node);n||(n=new xo(e.width,e.height,{depthBuffer:!1,magFilter:mn,minFilter:mn}),this.targets.set(e.node,n)),n.setSize(e.width,e.height),this.surfaces.set(t,e.node),this.renderer.setRenderTarget(n),this.draw(e),this.renderer.setRenderTarget(null);let r=t.material;r.emissiveMap||(r.needsUpdate=!0),r.emissiveMap=n.texture,r.emissive.setHex(0xffffff),r.color.setHex(0)}render(e,t,n,r,i){this.surfaces.clear(),this.worldCamera=t;let a=this.renderer;if(!n.overlays?.length&&!n.screens?.length){this.dispose(),a.render(e,t);return}let o=a.autoClear,s=a.info.autoReset;a.info.autoReset=!1,a.info.reset();try{let o=new Set;for(let e of n.screens??[])o.add(e.node),this.screen(e,r(e.node));for(let[e,t]of this.targets)o.has(e)||(t.dispose(),this.targets.delete(e));a.render(e,t),a.autoClear=!1,n.overlays?.length&&a.clearDepth();for(let e of n.overlays??[])i&&e.capture===!1||this.draw(e)}finally{a.setRenderTarget(null),a.autoClear=o,a.info.autoReset=s,this.end()}}end(){for(;this.batches.length>this.cursor;)this.batches.pop().dispose();this.cursor=0;for(let[e,t]of this.textures)this.used.has(e)||(t.dispose(),this.textures.delete(e));this.used.clear()}dispose(){this.cursor=0,this.used.clear(),this.end();for(let e of this.targets.values())e.dispose();this.targets.clear(),this.surfaces.clear(),this.effects?.dispose(),this.effects=void 0,this.worldCamera=void 0}};function dy(e){let t=e.userData.surface;if(t===`skin`||t===`eye`||t===`hair`||t===`oral`||t===`fabric`||t===`standard`)return t;let n=e.name;return/^(bodySkin|paleSkin|headSkin)$/.test(n)?`skin`:n===`eyeBallMat`?`eye`:n===`teethMat`||n===`tongueMat`?`oral`:/^(crop|coil|short\d+|bob\d+|braid\d+|long\d+|ponytail\d+|brow)Mat$/.test(n)?`hair`:/^(top|swimwear|outerwear|bottom|pants|headwear|Footwear)$/.test(n)?`fabric`:`standard`}function fy(e,t){let n=e.clone(!1);n.name=``,n.position.set(0,0,0),n.quaternion.identity(),n.scale.setScalar(1),n.updateMatrix(),n.morphTargetInfluences=e.morphTargetInfluences,n.castShadow=!1,n.onBeforeRender=()=>{n.receiveShadow=e.receiveShadow};let r=t.clone();return r.transparent=!0,r.depthWrite=!1,r.forceSinglePass=!0,r.alphaTest=.05,r.color=t.color,py(r,`hair`,!0),n.material=r,e.add(n),r}function py(e,t,n=!1){!n&&t===`hair`&&e.alphaTest>0&&(e.alphaTest=.62),e.customProgramCacheKey=()=>`studio-1-`+t+(n?`-tips`:``),e.onBeforeCompile=e=>{let r=(t,n)=>{let r=`#include <`+t+`>`;if(!e.fragmentShader.includes(r))throw Error(`Missing studio hook `+t);e.fragmentShader=e.fragmentShader.replace(r,n+`
`+r)};n&&r(`roughnessmap_fragment`,`if (diffuseColor.a >= .62) discard; diffuseColor.a = .85*smoothstep(.05,.62,diffuseColor.a);`),r(`lights_physical_fragment`,`
      #ifdef USE_ROUGHNESSMAP
        vec3 packedMR = texture2D(roughnessMap, vRoughnessMapUv).rgb;
        float cavity = ${t===`fabric`?`1.0`:`packedMR.r`};
        ${t===`fabric`?``:`roughnessFactor = roughness * (.55 + .9 * packedMR.g);`}
      #else
        float cavity = 1.0;
      #endif
      ${t===`skin`?`roughnessFactor = .50;`:``}
      ${t===`hair`?`roughnessFactor = max(.78, roughnessFactor);`:``}
      ${t===`fabric`?`
        roughnessFactor = max(.65, roughnessFactor);
        #ifdef USE_MAP
          // Weave relief from the existing albedo, in view-space metres.
          vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
          vec3 a = cross(dy,normal), b = cross(normal,dx);
          float det = dot(dx,a);
          float yarn = sampledDiffuseColor.r;
          normal = normalize(normal - .00028 * sign(det) *
            (a*dFdx(yarn) + b*dFdy(yarn)) / max(abs(det),1e-8));
        #endif`:``}
    `),r(`opaque_fragment`,`
      vec3 nWorld = inverseTransformDirection(normal,viewMatrix);
      vec3 reflection = inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
      float facing = saturate(dot(normal,geometryViewDir));
      float edge = 1.0-facing;
      vec3 base = diffuseColor.rgb;
      vec3 sky = mix(vec3(.12,.14,.20),vec3(.28,.36,.52),.5+.5*nWorld.y);
      float fill = saturate(.48+.35*facing-.28*nWorld.y);
      vec3 bounce = sky * (1.0-.45*metalnessFactor) * cavity
        + .23 * fill * vec3(.95,.98,1.02) * (1.0-metalnessFactor);
      vec3 environment = mix(vec3(.04,.05,.08),vec3(.18,.28,.44),.5+.5*reflection.y);
      bounce = base*bounce + environment * mix(vec3(.04),base,metalnessFactor) *
        (.35+.65*edge*edge*edge*edge) * (1.1-.6*material.roughness) * cavity * ${t===`skin`?`.22`:t===`hair`?`.08`:t===`fabric`?`.17`:`1.0`};
      outgoingLight += bounce * ambientLightColor - reflectedLight.indirectDiffuse
        - (1.0-${t===`skin`?`.32`:t===`hair`?`.035`:t===`fabric`?`.09`:`.65`})*reflectedLight.directSpecular;
      ${t===`skin`?`
        #if NUM_DIR_LIGHTS > 0
          float key = dot(normal,directionalLights[0].direction);
          float band = smoothstep(-.65,.15,key)*(1.0-smoothstep(.05,.70,key));
          outgoingLight += base * (.11*saturate((key+.32)/1.32)+.08*band*vec3(.88,.34,.22))
            * mix(directionalLights[0].color,directLight.color,.81);
        #endif`:``}
      ${t===`eye`?`outgoingLight += ambientLightColor * 1.2 * pow(saturate(dot(reflection,normalize(vec3(-.48,.65,.69)))),280.0);`:``}
      ${t===`fabric`?`outgoingLight += ambientLightColor * sqrt(max(base,vec3(0.0))) * edge*edge*edge * .085;`:``}
      ${t===`oral`?`outgoingLight *= .45;`:``}
      // A soft toe preserves detail in near-black hair and deep fabric dyes.
      vec3 x = max(outgoingLight,vec3(0.0));
      x += ambientLightColor * .005 / (1.0+20.0*x);
      outgoingLight = saturate((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));
    `)}}function my(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey(),i=e instanceof op;e.customProgramCacheKey=()=>r+`-live-fit-1`,e.onBeforeCompile=(e,r)=>{n(e,r),e.uniforms.liveFit={value:t};let a=`uniform float liveFit[10];
`+(i?``:`varying vec3 beforeFit;
`),o=Array.from({length:10},(e,t)=>`attribute vec4 field`+t+`;`).join(`
`),s=Array.from({length:9},(e,t)=>`field`+t+`*liveFit[`+t+`]`).join(`+`),c=`#include <skinning_vertex>`;if(!e.vertexShader.includes(c))throw Error(`Missing fit skinning hook`);if(e.vertexShader=a+o+`
`+e.vertexShader.replace(c,`
      ${i?``:`mat4 originalSkin = boneMatX*skinWeight.x + boneMatY*skinWeight.y +
         boneMatZ*skinWeight.z + boneMatW*skinWeight.w;
      beforeFit = (modelViewMatrix*bindMatrixInverse*originalSkin*bindMatrix*vec4(transformed,1.)).xyz;`}
      if(liveFit[9]>0.){
        vec4 d = ${s};
        float gap = d.w-dot(d.xyz,field9.xyz)-field9.w;
        transformed += d.xyz+field9.xyz*max(0.,gap);
      }
      ${c}
      if(liveFit[9]>0.)transformed *= liveFit[9];
    `),i)return;let l=`#include <normal_fragment_begin>`;if(!e.fragmentShader.includes(l))throw Error(`Missing fit normal hook`);e.fragmentShader=a+e.fragmentShader.replace(l,`
      ${l}
      if(liveFit[9]>0.){
        vec3 a=cross(dFdx(beforeFit),dFdy(beforeFit));
        vec3 b=cross(dFdx(vViewPosition),dFdy(vViewPosition));
        if(dot(a,a)>1e-22 && dot(b,b)>1e-22){
          a=normalize(a); b=normalize(b);
          vec3 axis=cross(a,b);
          normal=normalize(normal+cross(axis,normal)+cross(axis,cross(axis,normal))/max(.001,1.+dot(a,b)));
        }
      }
    `)}}var hy=class{atlas={value:null};style={value:0};grayscale={value:!1};update(e,t){let{instances:n,palette:r,style:i=`material`}=e,a=[`material`,`cel`,`clay`].indexOf(i);if(a<0)throw RangeError(`Invalid live style`);if(!r.length||r.length%16||!r.every(Number.isFinite))throw RangeError(`Invalid skin palette`);if(n){let e=r.length+16;if(e/4>t||n.length>t)throw RangeError(`Live cast exceeds texture limit`);for(let e of n)if(e.model.length!==16||e.palette.length!==r.length||!e.model.every(Number.isFinite)||!e.palette.every(Number.isFinite))throw RangeError(`Invalid live actor matrix or palette`);if(n.length){let t=e/4,r=this.atlas.value;(!r||r.image.width!==t||r.image.height<n.length)&&(r?.dispose(),r=new nf(new Float32Array(e*n.length),t,n.length,sr,En),this.atlas.value=r);let i=r.image.data;n.forEach(({model:t,palette:n},r)=>{i.set(t,r*e),i.set(n,r*e+16)}),r.needsUpdate=!0}}else this.dispose();this.style.value=a,this.grayscale.value=!!e.grayscale}bind(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey()+(t?`-cast`:`-solo`);e.customProgramCacheKey=()=>r,e.onBeforeCompile=(r,i)=>{n(r,i),t&&(r.uniforms.liveAtlas=this.atlas,r.vertexShader=r.vertexShader.replace(`#include <skinning_pars_vertex>`,`
          uniform mat4 bindMatrix, bindMatrixInverse;
          uniform highp sampler2D liveAtlas;
          mat4 liveMatrix(int x) {
            ivec2 p = ivec2(x, gl_InstanceID);
            return mat4(texelFetch(liveAtlas,p,0),texelFetch(liveAtlas,p+ivec2(1,0),0),
              texelFetch(liveAtlas,p+ivec2(2,0),0),texelFetch(liveAtlas,p+ivec2(3,0),0));
          }
          mat4 getBoneMatrix(float i) { return liveMatrix(0) * liveMatrix(4 + int(i)*4); }
        `)),e instanceof op||(r.uniforms.liveStyle=this.style,r.uniforms.liveGray=this.grayscale,r.fragmentShader=`uniform int liveStyle; uniform bool liveGray;
`+r.fragmentShader.replace(`#include <opaque_fragment>`,`
          if (liveStyle == 1) {
            float shade = max(dot(outgoingLight,vec3(.2126,.7152,.0722)),.001);
            outgoingLight *= (floor(min(shade,1.) * 4.) + .5) / (4. * shade);
          }
          if (liveStyle == 2) outgoingLight = vec3(.81,.70,.58) * (.22 + .78 * max(0.,dot(normal,normalize(vec3(.4,.6,1.)))));
          if (liveGray) outgoingLight = vec3(dot(outgoingLight,vec3(.2126,.7152,.0722)));
          #include <opaque_fragment>
        `))}}dispose(){this.atlas.value?.dispose(),this.atlas.value=null}},gy=class{studio;draw=new hy;crowd=!1;group=new pd;maps=new Map;parts;skeleton;lines;fit=new Float32Array(10);retired=[];tips=[];meshes=[];constructor(e,t){this.studio=t,e.add(this.group)}rebuild(e,t,n){if(!t||!Number.isInteger(t))throw RangeError(`Invalid skin palette`);for(let n of e){let e=n.positions.length/3;if(n.joints.some(e=>e>=t))throw RangeError(`Live joint outside palette`);if(n.fitField&&n.fitField.length!==e*40||!Number.isInteger(e)||n.normals.length!==e*3||n.uvs.length!==e*2||n.joints.length!==e*4||n.weights.length!==e*4||n.colors&&n.colors.length!==e*3)throw RangeError(`Inconsistent skin attributes`)}this.clearGeometry(),this.crowd=n;let r=new Set,i=(e,t=!1)=>{if(!e)return null;r.add(e);let n=this.maps.get(e);return n||(n=new vo(e),n.flipY=!1,this.studio&&(n.wrapS=n.wrapT=dn),t&&(n.colorSpace=aa),n.needsUpdate=!0,this.maps.set(e,n)),n},a=new of(Array.from({length:t},()=>new tf));this.skeleton=a;for(let t of e){let e=n?new fm:new ou;e.setIndex(new Sl(t.indices,1)),e.setAttribute(`position`,new Sl(t.positions,3).setUsage(da)),e.setAttribute(`normal`,new Sl(t.normals,3).setUsage(da)),e.setAttribute(`uv`,new Sl(t.uvs,2)),e.setAttribute(`skinIndex`,new Sl(t.joints,4)),e.setAttribute(`skinWeight`,new Sl(t.weights,4)),t.colors&&e.setAttribute(`color`,new Sl(t.colors,3));let r=i(t.metalRough),o=new ap({vertexColors:!!t.colors,side:2,alphaTest:t.cutoff??0,roughness:t.roughness??.72,metalness:t.metallic??0,map:i(t.albedo,!0),normalMap:i(t.normal),metalnessMap:r,roughnessMap:r});t.color&&o.color.setRGB(...t.color),this.studio&&py(o,t.surface??dy(o));let s=new ef(e,o);s.bind(a,new Y),s.frustumCulled=!1,s.castShadow=s.receiveShadow=!0;let c=this.studio&&t.surface===`hair`&&o.alphaTest>0?fy(s,o):void 0;if(c&&this.tips.push(c),t.fitField){let n=new hd(t.fitField,40);for(let t=0;t<10;t++)e.setAttribute(`field`+t,new _d(n,4,4*t));my(o,this.fit),c&&my(c,this.fit)}if(this.draw.bind(o,n),c&&this.draw.bind(c,n),n||t.fitField){let e=new op({depthPacking:ia});t.fitField&&my(e,this.fit),this.draw.bind(e,n),s.customDepthMaterial=e}this.group.add(s),this.meshes.push(s)}for(let[e,t]of this.maps)r.has(e)||(t.dispose(),this.maps.delete(e));this.parts=e}sync(e,t){let{parts:n,palette:r,changed:i,segments:a}=e;if(a&&(a.length%6||!a.every(Number.isFinite)))throw RangeError(`Expected finite diagnostic line endpoint pairs`);this.draw.update(e,t);let o=e.instances!==void 0;if(e.fitWeights){if(e.fitWeights.length!==10||!e.fitWeights.every(Number.isFinite)||e.fitWeights[9]<=0)throw RangeError(`Invalid fit weights`);this.fit.set(e.fitWeights)}else this.fit.fill(0);let s=r.length/16;(this.parts!==n||this.skeleton?.bones.length!==s||this.crowd!==o)&&this.rebuild(n,s,o),this.skeleton.bones.forEach((e,t)=>e.matrixWorld.fromArray(r,t*16));for(let t of this.tips)t.visible=!e.wireframe;if(this.meshes.forEach((t,n)=>{t.visible=e.instances?.length!==0,t.geometry instanceof fm&&(t.geometry.instanceCount=e.instances.length),t.material.wireframe=!!e.wireframe,(!i||i.includes(n))&&(t.geometry.attributes.position.needsUpdate=!0,t.geometry.attributes.normal.needsUpdate=!0)}),a?.length){this.lines||(this.lines=new ep(new ou,new hf({color:6815707,depthTest:!1,depthWrite:!1,transparent:!0})),this.lines.renderOrder=100,this.lines.frustumCulled=!1,this.group.add(this.lines));let e=this.lines.geometry.attributes.position;(!e||e.array.length<a.length)&&(this.lines.geometry.dispose(),this.lines.geometry=new ou,e=new Sl(new Float32Array(a.length),3).setUsage(da),this.lines.geometry.setAttribute(`position`,e)),this.lines.geometry.setDrawRange(0,a.length/3),e.array.set(a),e.needsUpdate=!0}this.lines&&(this.lines.visible=!!a?.length&&e.instances?.length!==0)}clearGeometry(){this.group.clear(),this.retired.push(...this.tips),this.tips=[];for(let e of this.meshes)e.geometry.dispose(),this.retired.push(e.material),e.customDepthMaterial instanceof op&&this.retired.push(e.customDepthMaterial);this.meshes=[],this.skeleton?.dispose(),this.lines?.geometry.dispose(),this.lines?.material.dispose(),this.lines=this.skeleton=this.parts=void 0}releaseRetired(){for(let e of this.retired)e.dispose();this.retired.length=0}dispose(){this.group.removeFromParent(),this.clearGeometry(),this.draw.dispose(),this.releaseRetired();for(let e of this.maps.values())e.dispose();this.maps.clear()}};function _y(e,t){if(!e)throw Error(`Invalid or unsupported GLB `+t)}function vy(e){return Number.isSafeInteger(e)&&e>=0}function yy(e,t,n){return _y(Array.isArray(e)&&vy(t)&&t<e.length,n+` index `+t),e[t]}function by(e){let t=new DataView(e),n=e=>t.getUint32(e,!0);_y(e.byteLength>=32&&n(0)===0x46546c67&&n(4)===2,`header`),_y(n(8)===e.byteLength,`file size`);let r=28+n(12);_y(r<=e.byteLength&&r%4==0&&n(16)===0x4e4f534a,`JSON chunk`),_y(n(r-4)===5130562&&r+n(r-8)===e.byteLength&&e.byteLength%4==0,`binary chunk`);let i=JSON.parse(new TextDecoder(`utf-8`,{fatal:!0}).decode(new Uint8Array(e,20,r-28)));_y(i?.asset?.version===`2.0`,`asset version`),_y(!i.extensionsRequired?.length,`required extensions `+i.extensionsRequired),_y(i.buffers?.length===1&&i.buffers[0].uri===void 0,`external buffer`);let a=i.buffers[0].byteLength;_y(vy(a)&&Math.ceil(a/4)*4===e.byteLength-r,`buffer size`);for(let e of i.bufferViews){let t=e.byteOffset??0;_y(e.buffer===0&&vy(t)&&vy(e.byteLength)&&e.byteLength>0&&t+e.byteLength<=a,`buffer view bounds`)}let o=new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]]),s=new Map([[`SCALAR`,1],[`VEC2`,2],[`VEC3`,3],[`VEC4`,4],[`MAT4`,16]]),c=i.accessors.map(e=>{let t=yy(i.bufferViews,e.bufferView,`accessor buffer view`),n=o.get(e.componentType),a=s.get(e.type);_y(n&&a&&!e.sparse&&vy(e.count)&&e.count>0,`accessor layout`);let c=e.byteOffset??0,l=t.byteStride??n*a,u=r+(t.byteOffset??0)+c;return _y(vy(c)&&u%n===0&&vy(l)&&l>=n*a&&l%n===0&&c+(e.count-1)*l+n*a<=t.byteLength,`accessor bounds`),{...e,start:u,stride:l,width:n}});for(let e of i.images??[])_y(e.uri===void 0&&[`image/png`,`image/jpeg`].includes(e.mimeType),`external or unsupported image`),yy(i.bufferViews,e.bufferView,`image buffer view`);for(let e of i.textures??[])yy(i.images,e.source,`texture image`),e.sampler!==void 0&&yy(i.samplers,e.sampler,`texture sampler`);for(let e of i.materials??[])for(let t of[e,e.pbrMetallicRoughness??{}])for(let[e,n]of Object.entries(t))e.endsWith(`Texture`)&&yy(i.textures,n?.index,e);_y(i.scenes.length===1,`multiple scenes`);let l=new Map;i.nodes.forEach((e,t)=>{for(let n of e.children??[])yy(i.nodes,n,`child`),_y(!l.has(n),`multiple parents`),l.set(n,t)});let u=new Set,d=(e,t)=>{yy(i.nodes,e,`node`),_y(t<256&&!u.has(e),`cyclic or deep hierarchy`),u.add(e);for(let n of i.nodes[e].children??[])d(n,t+1)};for(let e of yy(i.scenes,i.scene??0,`scene`).nodes)_y(!l.has(e),`scene root`),d(e,0);_y(u.size===i.nodes.length,`detached or cyclic hierarchy`);for(let e of i.skins??[]){_y(e.joints.length&&new Set(e.joints).size===e.joints.length,`skin joints`);for(let t of e.joints)_y(u.has(t),`skin joint node `+t);if(e.skeleton!==void 0&&_y(u.has(e.skeleton),`skeleton root`),e.inverseBindMatrices!==void 0){let t=yy(c,e.inverseBindMatrices,`bind matrices`);_y(t.type===`MAT4`&&t.componentType===5126&&t.count===e.joints.length,`bind matrices`)}}for(let e of i.nodes){let n=e.skin===void 0?void 0:yy(i.skins,e.skin,`skin`);if(e.mesh!==void 0)for(let r of yy(i.meshes,e.mesh,`mesh`).primitives){r.material!==void 0&&yy(i.materials,r.material,`material`),r.indices!==void 0&&yy(c,r.indices,`indices`);let e=yy(c,r.attributes.POSITION,`POSITION`).count;for(let[t,n]of Object.entries(r.attributes))_y(yy(c,n,t).count===e,t+` count`);if(!n)continue;let a=yy(c,r.attributes.JOINTS_0,`JOINTS_0`),o=yy(c,r.attributes.WEIGHTS_0,`WEIGHTS_0`);_y(o.type===`VEC4`&&a.type===`VEC4`&&!a.normalized&&[5121,5123].includes(a.componentType),`joint layout`);let s=o.componentType===5126;_y(s?!o.normalized:o.normalized&&[5121,5123].includes(o.componentType),`weight layout`);for(let r=0;r<e;r++){let e=0;for(let i=0;i<4;i++){let c=a.start+r*a.stride+i*a.width;_y((a.width===1?t.getUint8(c):t.getUint16(c,!0))<n.joints.length,`JOINTS_0 palette index`);let l=o.start+r*o.stride+i*o.width,u=s?t.getFloat32(l,!0):o.width===1?t.getUint8(l)/255:t.getUint16(l,!0)/65535;_y(Number.isFinite(u)&&u>=0&&u<=1,`skin weight`),e+=u}_y(Math.abs(e-1)<.01,`skin weight sum`)}}}for(let e of i.animations??[]){for(let t of e.samplers)yy(c,t.input,`animation input`),yy(c,t.output,`animation output`);for(let t of e.channels)yy(e.samplers,t.sampler,`animation sampler`),_y(u.has(t.target.node),`animation target`)}}var xy=`modulepreload`,Sy=function(e,t){return new URL(e,t).href},Cy={},wy={},Ty=function(e){return e.pathname.endsWith(`.css`)},Ey=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},e2=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=Sy(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=Ty(i);return Ey(Cy,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?wy[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:xy,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete wy[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(wy[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},t2=class extends Error{assetId;constructor(e,t,n){super(`GLB `+e+`: `+t,{cause:n}),this.assetId=e,this.name=`AssetError`}};function n2(e){let t=new Set,n=new Set,r=[],i=[],a=new Set;e.traverse(e=>{if(e instanceof tf&&i.push(e),e instanceof ef&&a.add(e.skeleton),e instanceof vu){r.push(e);for(let n of Array.isArray(e.material)?e.material:[e.material])t.add(n)}});for(let e of t)for(let t of Object.values(e))t instanceof vo&&n.add(t);return{meshes:r,bones:i,skins:a,materials:t,textures:n}}function r2(e,t){for(let n of e.scenes){let e=n2(n);for(let t of e.meshes)t.geometry.dispose();for(let t of e.materials)t.dispose();for(let t of e.skins)t.dispose();for(let n of e.textures)n.dispose(),t&&n.image?.close?.()}}function i2(e,t,n){let r=e.clone(e.model.scene),i=new pd;i.add(r);let a=new Tm(r),o=new Map,{meshes:s,bones:c,skins:l}=n2(r),u=new Map;function d(e){let t=e.clone();return n&&t instanceof ap&&py(t,dy(t)),t instanceof ap&&u.set(t,t.color.clone()),t}for(let e of s)e.material=Array.isArray(e.material)?e.material.map(d):d(e.material),e instanceof ef&&(e.frustumCulled=!1),n&&e.material instanceof ap&&e.material.alphaTest>0&&dy(e.material)===`hair`&&fy(e,e.material);t.add(i);let f;function p(t,n){let r=o.get(t.clip);r||(r=a.clipAction(e.model.animations.find(e=>e.name===t.clip)),o.set(t.clip,r)),r.play(),r.paused=!0;let i=r.getClip().duration;r.time=t.loop===!1?Math.min(i,Math.max(0,t.seconds)):(t.seconds%i+i)%i,r.setEffectiveWeight(n)}return{asset:e,update(e){i.position.set(...e.position??a2),i.rotation.set(...e.rotation??a2),i.scale.setScalar(e.scale??1),e.showSkeleton&&!f&&(f=new oh(r),f.setColors(new X(6422495),new X(0xffc468)),f.frustumCulled=!1,f.renderOrder=100,t.add(f)),f&&(f.visible=!!e.showSkeleton);for(let t of s)t.castShadow=e.castShadow??!0,t.receiveShadow=e.receiveShadow??!0;for(let[t,n]of u){let r=e.colors?.[t.name];typeof r==`number`?t.color.setHex(r):t.color.copy(n)}for(let e of o.values())e.setEffectiveWeight(0);if(e.motions)for(let t of e.motions)p(t,t.weight);else e.motion&&p(e.motion,1-(e.blend?.weight??0)),e.blend&&p(e.blend,e.blend.weight);a.update(0)},joints(){return i.updateMatrixWorld(!0),Object.fromEntries(c.map(e=>[e.name,new K().setFromMatrixPosition(e.matrixWorld).toArray()]))},dispose(){f?.removeFromParent(),f?.dispose(),i.removeFromParent(),a.stopAllAction(),a.uncacheRoot(r);for(let e of n2(r).materials)e.dispose();for(let e of l)e.dispose()}}}var a2=[0,0,0],o2=class{scene;studio;assets=new Map;pending=new Map;actors=new Map;constructor(e,t){this.scene=e,this.studio=t}async load(e,t,n){if(!e||this.pending.has(e)||this.assets.has(e))throw new t2(e,`missing or duplicate ID`);let r=new AbortController;this.pending.set(e,r);let i=()=>r.abort(),a;n?.addEventListener(`abort`,i,{once:!0});try{n?.throwIfAborted();let i=t.slice(0);by(i);let[{GLTFLoader:o},{clone:s}]=await Promise.all([e2(()=>import(`./GLTFLoader-CjVpG2lR.js`),[],import.meta.url),e2(()=>import(`./SkeletonUtils-CLUHHyb9.js`),[],import.meta.url)]);r.signal.throwIfAborted();let c=new tm,l=!1;if(c.onError=()=>{l=!0},a=await new o(c).parseAsync(i,``),r.signal.throwIfAborted(),l)throw Error(`texture decode failed`);let u=n2(a.scene);if(!u.meshes.length)throw Error(`empty scene`);let d=new Set,f=a.animations.map(e=>{if(!e.name||d.has(e.name)||!Number.isFinite(e.duration)||e.duration<=0||!e.validate())throw Error(`invalid animation `+e.name);return d.add(e.name),Object.freeze({name:e.name,duration:e.duration})}),p=Object.freeze({id:e,clips:Object.freeze(f),textures:u.textures.size,joints:Object.freeze(u.bones.map(e=>e.name)),materials:Object.freeze(Array.from(u.materials,e=>e.name))});return this.assets.set(e,{model:a,info:p,clone:s}),p}catch(t){throw a&&r2(a,!0),r.signal.aborted||n?.aborted?new DOMException(`Cancelled GLB `+e,`AbortError`):new t2(e,t instanceof Error?t.message:`decode failed`,t)}finally{n?.removeEventListener(`abort`,i),this.pending.get(e)===r&&this.pending.delete(e)}}unload(e){this.pending.get(e)?.abort(),this.pending.delete(e);let t=this.assets.get(e);if(t){for(let[e,n]of this.actors)n.asset===t&&(n.dispose(),this.actors.delete(e));r2(t.model,!0),this.assets.delete(e)}}sync(e){let t=new Set;for(let n of e){let e=this.assets.get(n.asset);if(!e)throw new t2(n.asset,`not loaded`);if(!n.id||t.has(n.id))throw RangeError(`Duplicate or empty actor ID`);if(t.add(n.id),n.blend&&(!n.motion||n.blend.clip===n.motion.clip||!(n.blend.weight>=0&&n.blend.weight<=1)))throw RangeError(`Invalid crossfade`);if(n.motions&&(n.motion||n.blend||!n.motions.length||new Set(n.motions.map(e=>e.clip)).size!==n.motions.length||n.motions.some(e=>!Number.isFinite(e.weight)||e.weight<0||e.weight>1)||Math.abs(n.motions.reduce((e,t)=>e+t.weight,0)-1)>1e-6))throw RangeError(`Invalid weighted motions`);for(let t of[...n.motions??[],n.motion,n.blend])if(t&&(!Number.isFinite(t.seconds)||!e.info.clips.some(e=>e.name===t.clip)))throw new t2(n.asset,`invalid clip or seconds for `+t.clip);for(let[t,r]of Object.entries(n.colors??{}))if(!e.info.materials.includes(t)||!Number.isInteger(r)||r<0||r>0xffffff)throw new t2(n.asset,`invalid material override `+t)}for(let[e,n]of this.actors)t.has(e)||(n.dispose(),this.actors.delete(e));for(let t of e){let e=this.assets.get(t.asset),n=this.actors.get(t.id);if(n?.asset!==e){let r=i2(e,this.scene,this.studio);n?.dispose(),this.actors.set(t.id,r),n=r}n.update(t)}}joints(e){let t=this.actors.get(e);if(!t)throw RangeError(`Unknown actor `+e);return t.joints()}reset(e){for(let e of this.pending.values())e.abort();this.pending.clear();for(let e of this.actors.values())e.dispose();this.actors.clear();for(let t of this.assets.values())r2(t.model,e);e&&this.assets.clear()}};function $(e,t){if(!e)throw RangeError(`Invalid 3D `+t)}function s2(e){$(e.length===3&&e.every(Number.isFinite),`vector`)}function c2(e){$(Number.isInteger(e)&&e>=0&&e<=0xffffff,`color`)}function l2(e,t){$([e.width,e.height].every(e=>Number.isFinite(e)&&e>0&&e<=t),`screen dimensions`);let n=e.effects;if(n){for(let e of[n.darkness,n.vignette,n.glow])e!==void 0&&$(Number.isFinite(e)&&e>=0&&e<=1,`effect strength`);c2(n.ambient??0),c2(n.tint??0xffffff);for(let e of n.lights??[])$([e.x,e.y,e.radius,e.intensity].every(Number.isFinite)&&e.radius>0&&e.intensity>=0&&e.intensity<=1,`point light`),c2(e.color)}for(let n of e.items){if(n.circle&&$(n.circle.length===4&&n.circle.every(Number.isFinite),`circle`),n.polygon){$(n.polygon.length===8,`polygon`);for(let e=0;e<8;e++)$(Number.isFinite(n.polygon[e]),`polygon`)}n.transform&&$(n.transform.length===6&&n.transform.every(Number.isFinite),`transform`),n.blend!==void 0&&$(n.blend===`normal`||n.blend===`additive`||n.blend===`multiply`,`blend`),$(Number.isFinite(n.x)&&Number.isFinite(n.y)&&Number.isFinite(n.width)&&Number.isFinite(n.height)&&n.width>=0&&n.height>=0,`screen bounds`),c2(n.color??0xffffff);let e=n.opacity??1;if($(Number.isFinite(e)&&e>=0&&e<=1,`opacity`),$(!(n.image&&n.text!==void 0),`ambiguous sprite`),n.text!==void 0&&$(typeof n.text==`string`&&n.width<=t&&n.height<=t,`text`),n.clip&&$(n.clip.length===4&&n.clip.every(Number.isFinite)&&n.clip[2]>=0&&n.clip[3]>=0,`clip`),n.crop){let[e,t,r,i]=n.crop;$(!!n.image&&n.crop.every(Number.isFinite)&&e>=0&&t>=0&&r>0&&i>0&&e+r<=(`naturalWidth`in n.image?n.image.naturalWidth:n.image.width)&&t+i<=(`naturalHeight`in n.image?n.image.naturalHeight:n.image.height),`atlas crop`)}}}function u2(e,t=1/0){let n=e.camera;s2(n.position),s2(n.target),$(n.position.some((e,t)=>e!==n.target[t]),`camera direction`);let r=n.near??.05,i=n.far??500;$(r>0&&i>r&&Number.isFinite(i),`clip range`),$(n.kind===`perspective`?n.fov>0&&n.fov<Math.PI:n.kind===`orthographic`&&n.height>0&&Number.isFinite(n.height),`projection`),c2(e.background??0);let a=e.ambient??1;$(Number.isFinite(a)&&a>=0,`ambient`),e.sun&&(s2(e.sun.position),$(e.sun.position.some(e=>e!==0)&&e.sun.intensity>=0&&Number.isFinite(e.sun.intensity),`sun`));for(let t of e.actors??[])t.position&&s2(t.position),t.rotation&&s2(t.rotation),t.scale!==void 0&&$(Number.isFinite(t.scale)&&t.scale>0,`actor scale`);$(!(e.live&&e.liveGroups),`ambiguous live groups`);let o=new Map;for(let t of e.nodes){$(!!t.id&&!o.has(t.id),`node ID`),$([`group`,`box`,`sphere`].includes(t.shape),`shape`),o.set(t.id,t),t.position&&s2(t.position),t.rotation&&s2(t.rotation),t.scale&&(s2(t.scale),$(t.scale.every(e=>e>0),`scale`)),c2(t.color??0xffffff);for(let e of[t.roughness??1,t.metalness??0])$(e>=0&&e<=1,`material`)}let s=new Set;for(let n of e.screens??[])$(o.get(n.node)?.shape===`box`&&!s.has(n.node),`screen node`),s.add(n.node),l2(n,t),$(Number.isInteger(n.width)&&Number.isInteger(n.height),`texture dimensions`);for(let n of e.overlays??[])l2(n,t);let c=new Set;for(let t of e.nodes){let e=new Set,n=t;for(;n&&!c.has(n.id)&&($(!e.has(n.id),`parent cycle`),e.add(n.id),n.parent!==void 0);)n=o.get(n.parent),$(!!n,`missing parent`);for(let t of e)c.add(t)}}var d2=1e-7,f2=class{state;radius;height;walkSpeed;runSpeed;gravity;jumpSpeed;jumpHeld=!1;constructor(e={}){let{position:t=[0,0,0],radius:n=.25,height:r=1.8,walkSpeed:i=2.15,runSpeed:a=4,gravity:o=18,jumpSpeed:s=6}=e;if(t.length!==3||!t.every(Number.isFinite)||![n,r,i,a,o,s].every(e=>Number.isFinite(e)&&e>0))throw RangeError(`Invalid character controller options`);this.radius=n,this.height=r,this.walkSpeed=i,this.runSpeed=a,this.gravity=o,this.jumpSpeed=s,this.state={x:t[0],y:t[1],z:t[2],velocityY:0,heading:Math.PI,grounded:!1,moving:!1,running:!1,distance:0}}step(e,t,n){if(!Number.isFinite(e)||e<0||e>.25)throw RangeError(`Character step must be between 0 and 0.25 seconds`);let r=t.x??0,i=t.z??0;if(![r,i].every(Number.isFinite))throw RangeError(`Invalid character input`);for(let e of n)if(e.min.length!==3||e.max.length!==3||!e.min.every(Number.isFinite)||!e.max.every(Number.isFinite)||!e.min.every((t,n)=>t<e.max[n]))throw RangeError(`Invalid character obstacle`);let a=this.state,o=Math.hypot(r,i),s=o>1?1/o:1,c=t.run?this.runSpeed:this.walkSpeed;t.jump&&!this.jumpHeld&&a.grounded&&(a.velocityY=this.jumpSpeed,a.grounded=!1),this.jumpHeld=!!t.jump;let l=a.x,u=a.z;o>d2&&(a.heading=Math.atan2(r,i));let d=e;for(;d>d2;){let e=Math.min(d,1/120);d-=e,a.velocityY-=this.gravity*e;let t=[r*s*c*e,a.velocityY*e,i*s*c*e];a.grounded=!1;for(let e=0;e<4&&t.some(e=>Math.abs(e)>d2);e++){let e=[a.x,a.y,a.z],r=1,i=-1;for(let a of n){let n=[a.min[0]-this.radius,a.min[1]-this.height,a.min[2]-this.radius],o=[a.max[0]+this.radius,a.max[1],a.max[2]+this.radius],s=-1/0,c=1/0,l=-1;for(let r=0;r<3;r++){if(Math.abs(t[r])<d2){if(e[r]<=n[r]+d2||e[r]>=o[r]-d2){s=1/0;break}continue}let i=(n[r]-e[r])/t[r],a=(o[r]-e[r])/t[r],u=Math.min(i,a),d=Math.max(i,a);u>s&&(s=u,l=r),c=Math.min(c,d)}l>=0&&s>=-1e-7&&s<=c&&c>=0&&s<r&&(r=Math.max(0,s),i=l)}if(a.x+=t[0]*r,a.y+=t[1]*r,a.z+=t[2]*r,i<0)break;i===1&&(t[1]<0&&(a.grounded=!0),a.velocityY=0),t=t.map((e,t)=>t===i?0:e*(1-r))}}let f=Math.hypot(a.x-l,a.z-u);return a.moving=f>d2,a.running=a.moving&&!!t.run,a.distance+=f,a}},p2=class{clips;fadeSeconds;current=`idle`;times={idle:0,walk:0,run:0,jump:0};weights={idle:1,walk:0,run:0,jump:0};start={...this.weights};elapsed=0;constructor(e,t=.16){if(this.clips=e,this.fadeSeconds=t,!Object.values(e).every(Boolean)||new Set(Object.values(e)).size!==4||!Number.isFinite(t)||t<=0)throw RangeError(`Invalid character animation configuration`)}step(e,t){if(!Number.isFinite(e)||e<0)throw RangeError(`Invalid animation step`);let n=t.grounded?t.running?`run`:t.moving?`walk`:`idle`:`jump`;n!==this.current&&(this.start={...this.weights},this.current=n,this.elapsed=0,n===`jump`&&(this.times.jump=0)),this.elapsed+=e;let r=Math.min(1,this.elapsed/this.fadeSeconds),i=Object.keys(this.clips);for(let t of i)this.weights[t]=this.start[t]*(1-r)+(t===this.current?r:0),this.weights[t]>0&&(this.times[t]+=e);return{motions:i.filter(e=>this.weights[e]>0).map(e=>({clip:this.clips[e],seconds:this.times[e],loop:e!==`jump`,weight:this.weights[e]}))}}},m2=class{heap=[];before(e,t){return e.priority<t.priority||e.priority===t.priority&&e.order<t.order}push(e){let t=this.heap,n=t.length;for(t.push(e);n>0;){let r=n-1>>1;if(!this.before(e,t[r]))break;t[n]=t[r],n=r}t[n]=e}pop(){let e=this.heap,t=e[0],n=e.pop();if(!n||!e.length)return t;let r=0;for(;r*2+1<e.length;){let t=r*2+1;if(t+1<e.length&&this.before(e[t+1],e[t])&&t++,!this.before(e[t],n))break;e[r]=e[t],r=t}return e[r]=n,t}},h2=class{columns;rows;options;constructor(e){let{minX:t,minZ:n,maxX:r,maxZ:i,cellSize:a,radius:o,height:s,groundY:c=0,obstacles:l}=e;if(![t,n,r,i,a,o,s,c].every(Number.isFinite)||r<=t||i<=n||a<=0||o<=0||s<=0||!Array.isArray(l))throw RangeError(`Invalid navigation grid`);if(this.columns=Math.floor((r-t)/a),this.rows=Math.floor((i-n)/a),!this.columns||!this.rows||this.columns*this.rows>25e4)throw RangeError(`Invalid navigation grid size`);this.options={...e,groundY:c,obstacles:[...l]},this.validateObstacles(l)}validateObstacles(e){for(let t of e)if(t.min.length!==3||t.max.length!==3||!t.min.every(Number.isFinite)||!t.max.every(Number.isFinite)||!t.min.every((e,n)=>e<t.max[n]))throw RangeError(`Invalid navigation obstacle`)}blocked(e,t){let{radius:n,height:r,groundY:i=0}=this.options;return t.some(t=>t.max[1]>i+1e-6&&t.min[1]<i+r&&e.x>t.min[0]-n&&e.x<t.max[0]+n&&e.z>t.min[2]-n&&e.z<t.max[2]+n)}clearSegment(e,t,n){let{radius:r,height:i,groundY:a=0}=this.options;return n.every(n=>{if(n.max[1]<=a+1e-6||n.min[1]>=a+i)return!0;let o=[n.min[0]-r,n.min[2]-r],s=[n.max[0]+r,n.max[2]+r],c=[e.x,e.z],l=[t.x-e.x,t.z-e.z],u=-1/0,d=1/0;for(let e=0;e<2;e++){if(Math.abs(l[e])<1e-9){if(c[e]<=o[e]+1e-7||c[e]>=s[e]-1e-7)return!0;continue}let t=(o[e]-c[e])/l[e],n=(s[e]-c[e])/l[e];u=Math.max(u,Math.min(t,n)),d=Math.min(d,Math.max(t,n))}return!(u>=-1e-7&&u<=d&&d>1e-7&&u<1-1e-7)})}findPath(e,t,n=[]){let r=this.findPathIncremental(e,t,n),i=r.next();for(;!i.done;)i=r.next();return i.value}*findPathIncremental(e,t,n=[],r=128){if(![e.x,e.z,t.x,t.z].every(Number.isFinite))throw RangeError(`Invalid navigation point`);if(!Number.isSafeInteger(r)||r<1||r>25e4)throw RangeError(`Invalid navigation search budget`);e={...e},t={...t},this.validateObstacles(n);let{minX:i,minZ:a,cellSize:o,obstacles:s}=this.options,c=e=>({x:Math.floor((e.x-i)/o),z:Math.floor((e.z-a)/o)}),l=(e,t)=>({x:i+(e+.5)*o,z:a+(t+.5)*o}),u=(e,t)=>e>=0&&t>=0&&e<this.columns&&t<this.rows,d=c(e),f=c(t),p=[...s,...n].map(e=>({min:[...e.min],max:[...e.max]}));if(!u(d.x,d.z)||!u(f.x,f.z)||this.blocked(e,s)||this.blocked(t,p))return[];let m=(e,t)=>{let n=[];for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++){let a=t.x+i,o=t.z+r,s=l(a,o);u(a,o)&&!this.blocked(s,p)&&this.clearSegment(e,s,p)&&n.push({x:a,z:o,d:Math.hypot(e.x-s.x,e.z-s.z)})}return n.sort((e,t)=>e.d-t.d),n[0]},h=m(e,d),g=m(t,f);if(!h||!g)return[];let _=(e,t)=>t*this.columns+e,v=_(h.x,h.z),y=_(g.x,g.z),b=new m2,x=new Map([[v,0]]),S=new Map,C=e=>Math.abs(e%this.columns-g.x)+Math.abs(Math.floor(e/this.columns)-g.z),w=0;b.push({id:v,score:0,priority:C(v),order:w++});let T=Math.abs(g.x-h.x)>=Math.abs(g.z-h.z)?Math.sign(g.x-h.x)||1:0,E=T?0:Math.sign(g.z-h.z)||1,D=[[T,E],[-E,T],[E,-T],[-T,-E]],O=0;for(let e=b.pop();e;e=b.pop()){O===r&&(O=0,yield),O++;let n=e.id;if(e.score!==x.get(n))continue;if(n===y){let e=[];for(let t=y;e.push(l(t%this.columns,Math.floor(t/this.columns))),t!==v;t=S.get(t))O===r&&(O=0,yield),O++;return e.reverse(),e.push({...t}),e}let i=n%this.columns,a=Math.floor(n/this.columns);for(let[e,t]of D){let r=i+e,o=a+t,s=_(r,o);if(!u(r,o)||this.blocked(l(r,o),p)||!this.clearSegment(l(i,a),l(r,o),p))continue;let c=x.get(n)+1;c<(x.get(s)??1/0)&&(S.set(s,n),x.set(s,c),b.push({id:s,score:c,priority:c+C(s),order:w++}))}}return[]}},g2=class{grid;controller;retrySeconds;nodesPerStep;status=`idle`;goal;path=[];retry=0;stuck=0;search;constructor(e,t,n=.4,r=128){if(this.grid=e,this.controller=t,this.retrySeconds=n,this.nodesPerStep=r,!Number.isFinite(n)||n<=0||!Number.isSafeInteger(r)||r<1||r>25e4||t.radius!==e.options.radius||t.height!==e.options.height)throw RangeError(`Navigation agent clearance must match its controller`)}setGoal(e){if(e&&![e.x,e.z].every(Number.isFinite))throw RangeError(`Invalid navigation goal`);this.goal=e?{...e}:void 0,this.path=[],this.search=void 0,this.retry=0,this.stuck=0,this.status=e?`planning`:`idle`}*plan(e,t,n){let r=yield*this.grid.findPathIncremental(e,t,n,this.nodesPerStep);if(r.length||!n.length)return r;if(yield,!(yield*this.grid.findPathIncremental(e,t,[],this.nodesPerStep)).length)return[];let i=this.grid.options.cellSize;for(let a=2;a<=4;a++)for(let[o,s]of[[a,0],[0,a],[-a,0],[0,-a],[a,a],[-a,a],[-a,-a],[a,-a]]){let a={x:t.x+o*i,z:t.z+s*i};if(!(Math.hypot(a.x-e.x,a.z-e.z)<i*.75)&&(yield,(r=yield*this.grid.findPathIncremental(e,a,n,this.nodesPerStep)).length))return r}return[]}*detour(e,t,n){let r=t.x-e.x,i=t.z-e.z,a=Math.hypot(r,i);if(a<1e-6)return[];let o=Math.max(this.grid.options.cellSize*2,this.controller.radius*3);for(let t of[1,-1]){let s={x:e.x-i/a*o*t,z:e.z+r/a*o*t},c=yield*this.grid.findPathIncremental(e,s,n,this.nodesPerStep);if(c.length)return c;yield}return[]}step(e,t=[]){if(!Number.isFinite(e)||e<=0||e>.25)throw RangeError(`Invalid navigation step`);let n=this.controller.state,r=[...this.grid.options.obstacles,...t];if(!this.goal)return this.controller.step(e,{},r),this.status=`idle`;if(Math.hypot(this.goal.x-n.x,this.goal.z-n.z)<.04)return this.controller.step(e,{},r),this.path=[],this.search=void 0,this.status=`arrived`;if(this.retry-=e,!this.path.length&&(this.search||this.retry<=0)){this.search||=this.plan({x:n.x,z:n.z},{...this.goal},t);let e=this.search.next();e.done&&(this.search=void 0,this.path=e.value,this.retry=this.path.length?0:this.retrySeconds)}for(;this.path.length&&Math.hypot(this.path[0].x-n.x,this.path[0].z-n.z)<.025;)this.path.shift();let i=this.path[0];if(!i)return this.controller.step(e,{},r),this.status=this.search?`planning`:`blocked`;let a=i.x-n.x,o=i.z-n.z,s=Math.hypot(a,o),c=Math.min(1,s/(this.controller.walkSpeed*e));this.controller.step(e,{x:a/s*c,z:o/s*c},r);let l=s-Math.hypot(i.x-n.x,i.z-n.z);return this.stuck=l>e*.01?0:this.stuck+e,this.stuck>=.25?(this.path=[],this.retry=0,this.stuck=0,t.length&&(this.search=this.detour({x:n.x,z:n.z},{...this.goal},t)),this.status=this.search?`planning`:`blocked`):this.status=`moving`}},_2=class extends Error{code;constructor(e,t){super(`Maverick 3D: `+e,t),this.code=e,this.name=`ViewportError`}},v2=new WeakSet;function y2(e,{studio:t=!1,retain2D:n=!1}={}){if(v2.has(e))throw new _2(`surface-busy`);let r;try{let t=e.getContext(`webgl2`,{antialias:!0,alpha:!0,preserveDrawingBuffer:n});if(!t||t.isContextLost())throw Error(`A working WebGL2 surface is required`);r=new oy({canvas:e,context:t,antialias:!0})}catch(e){throw new _2(`webgl2-unavailable`,{cause:e})}v2.add(e),r.shadowMap.type=2;let i=new md,a=new uy(r),o=new o2(i,t),s=[],c=new X;i.background=n?null:c,n&&r.setClearColor(0,0);let l=new um;l.shadow.mapSize.set(1024,1024),l.shadow.normalBias=.015,t&&(l.color.setRGB(1.84/1.88,1,1.94/1.88),l.shadow.intensity=.8,l.shadow.normalBias=.006,l.shadow.bias=-35e-5);let u=new dm;i.add(l,u);let d,f,p=new sd,m=new cm,h=new Map,g=e.width,_=e.height,v=!1,y=!1;function b(){return v?`disposed`:y?`lost`:g&&_?`ready`:`suspended`}function x(){if(v)throw new _2(`disposed`)}function S(e){e.preventDefault(),y=!0,T()}function C(){!(y=r.getContext().isContextLost())&&g&&_&&r.setSize(g,_,!1)}e.addEventListener(`webglcontextlost`,S),e.addEventListener(`webglcontextrestored`,C);function w(e){e.object.removeFromParent(),e.object instanceof vu&&e.object.material.dispose()}function T(){a.dispose();for(let e of s)e.dispose();s.length=0,o.reset(v);for(let e of h.values())w(e);h.clear(),d?.dispose(),f?.dispose(),d=f=void 0,l.shadow.dispose(),l.shadow.map=null}function E(e,t){let n=new Set(e.map(e=>e.id));for(let[e,t]of h)n.has(e)||(w(t),h.delete(e));for(let t of e){let e=h.get(t.id);if(e?.shape===t.shape)continue;e&&w(e);let n=t.shape===`group`?new pd:new vu(t.shape===`box`?d??=new xu:f??=new ip(.5,32,24),new ap);h.set(t.id,{shape:t.shape,object:n})}let r=e=>e.parent===void 0?i:h.get(e.parent).object;for(let t of e){let e=h.get(t.id).object;e.parent!==r(t)&&e.removeFromParent()}for(let n of e){let e=h.get(n.id).object;e.parent||r(n).add(e),e.position.set(...n.position??b2),e.rotation.set(...n.rotation??b2),e.scale.set(...n.scale??x2),e instanceof vu&&(e.material.emissiveMap&&!t?.some(e=>e.node===n.id)&&(e.material.emissiveMap=null,e.material.emissive.setHex(0),e.material.needsUpdate=!0),e.material.color.setHex(n.color??0xffffff),e.material.roughness=n.roughness??.65,e.material.metalness=n.metalness??0,e.castShadow=n.castShadow??!0,e.receiveShadow=n.receiveShadow??!0)}}function D(e){let{render:t,memory:n}=r.info;return{status:b(),draws:e?t.calls:0,triangles:e?t.triangles:0,textures:n.textures,geometries:n.geometries}}function O(e,{capture:d=!1,clear:f=!0}={}){if(x(),b()!==`ready`)return D(!1);u2(e,r.capabilities.maxTextureSize),o.sync(e.actors??[]);let v=e.liveGroups??(e.live?[e.live]:[]);for(;s.length>v.length;)s.pop().dispose();v.forEach((e,n)=>{(s[n]??=new gy(i,t)).sync(e,r.capabilities.maxTextureSize)}),E(e.nodes,e.screens),c.setHex(e.background??1382950),u.intensity=e.ambient??1,l.visible=!!e.sun,l.castShadow=r.shadowMap.enabled=!!e.sun?.shadows,e.sun&&(l.position.set(...e.sun.position),l.intensity=e.sun.intensity);let y=e.camera,S=g/_,C=y.kind===`perspective`?p:m;y.kind===`perspective`?(p.fov=y.fov*180/Math.PI,p.aspect=S):(m.top=y.height/2,m.bottom=-m.top,m.right=m.top*S,m.left=-m.right),C.near=y.near??.05,C.far=y.far??500,C.position.set(...y.position),C.lookAt(...y.target),C.updateProjectionMatrix();try{n&&(r.autoClear=f),a.render(i,C,e,e=>h.get(e).object,d)}finally{for(let e of s)e.releaseRetired()}return D(!0)}return{async loadGLB(e,t,n){if(x(),y)throw Error(`Wait for WebGL restoration before loading`);return o.load(e,t,n)},unloadGLB(e){x(),o.unload(e)},joints(e){return x(),o.joints(e)},get status(){return b()},resize(e,t,n=1){if(x(),![e,t,n].every(Number.isFinite)||e<0||t<0||n<=0)throw RangeError(`Invalid size`);let i=Math.floor(e*n),a=Math.floor(t*n);if(i>r.capabilities.maxTextureSize||a>r.capabilities.maxTextureSize)throw RangeError(`Size exceeds texture limit`);(g!==i||_!==a)&&(g=i,_=a,!y&&i&&a&&r.setSize(i,a,!1))},render:O,render2D(e,t=0){return O({nodes:[],background:t,overlays:[e],camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}})},pickScreen(e,t){return x(),b()===`ready`?a.pick(e,t,i):null},sample(e,t){if(x(),!Number.isFinite(e))throw RangeError(`Invalid time`);return b()===`ready`?O(t(e)):D(!1)},dispose(){v||(v=!0,e.removeEventListener(`webglcontextlost`,S),e.removeEventListener(`webglcontextrestored`,C),T(),i.clear(),r.dispose(),v2.delete(e))}}}var b2=[0,0,0],x2=[1,1,1],S2=Object.freeze([{x:-2.6,z:-1.6},{x:2.6,z:-1.6},{x:-2.6,z:1.6},{x:2.6,z:1.6}]),C2=2.15,w2=4,T2=.8,E2=(e,t,n,r,i,a)=>({min:[e-r/2,t-i/2,n-a/2],max:[e+r/2,t+i/2,n+a/2]}),e4=[E2(0,-.09,0,13.2,.18,9.1),E2(-6.6,1.65,0,.16,3.3,9.1),E2(6.6,1.65,0,.16,3.3,9.1),E2(0,1.65,-4.55,13.2,3.3,.16),E2(0,1.65,4.55,13.2,3.3,.16),E2(-5.25,.48,-3.55,1,.96,.6),E2(5.75,.24,-3.7,.44,.48,.44),...S2.flatMap(({x:e,z:t})=>[E2(e,.42,t,1.9,.84,.96),E2(e,.55,t+1.05,.55,1.1,.65)])];function t4(e,t,n){if(!Number.isFinite(t)||t<=0)return;e.time+=t;let r=Number(!!n.right)-Number(!!n.left),i=Number(!!n.down)-Number(!!n.up),a=Number.isFinite(n.cameraYaw)?n.cameraYaw:0,o=r*Math.cos(a)+i*Math.sin(a),s=i*Math.cos(a)-r*Math.sin(a),c=e.people.map(e=>E2(e.x,.9,e.z,.5,1.8,.5));e.controller.step(t,{x:o,z:s,run:n.run,jump:n.jump},[...e4,...c]),e.playerMotion=e.animator.step(t,e.player);for(let n of e.people){let r=[e.player,...e.people.filter(e=>e!==n)].map(e=>E2(e.x,.9,e.z,.5,1.8,.5)),i=n.navigator.step(t,r),a=n.body.state;if(n.x=a.x,n.z=a.z,n.heading=a.heading,n.distance=a.distance,n.motion=n.animator.step(t,a),i===`arrived`){n.target=(n.target+1)%n.route.length;let[e,t]=n.route[n.target];n.navigator.setGoal({x:e,z:t})}}}var n4={scale:1,shadows:!0},r4,i4=document.getElementById(`hud`),a4=document.getElementById(`hud`),o4=document.getElementById(`status`),s4=new Set,c4=function(){let e=new f2({position:[0,0,3.25],walkSpeed:C2,runSpeed:w2});e.step(1/120,{},e4);let t=new h2({minX:-6.3,minZ:-4.2,maxX:6.3,maxZ:4.2,cellSize:.35,radius:.25,height:1.8,obstacles:e4}),n=(e,n,r,i,a)=>{let o=new f2({position:[r,0,i],walkSpeed:T2});o.step(1/120,{},e4);let s=new g2(t,o);return s.setGoal({x:a[0][0],z:a[0][1]}),{id:e,asset:n,x:r,z:i,heading:0,distance:0,target:0,route:a,body:o,navigator:s,animator:new p2({idle:`idle`,walk:`walk`,run:`run`,jump:`jump`}),motion:{motions:[{clip:`idle`,seconds:0,weight:1}]}}};return{time:0,controller:e,player:e.state,animator:new p2({idle:`idle`,walk:`walk`,run:`run`,jump:`jump`}),playerMotion:{motions:[{clip:`idle`,seconds:0,weight:1}]},people:[n(`colleague-1`,`amara`,-5.1,-3,[[5.1,-3],[-5.1,3]]),n(`colleague-2`,`rowan`,5.1,3,[[-5.1,3],[5.1,-3]]),n(`colleague-3`,`amara`,-.9,-3,[[5.1,3],[-.9,-3]]),n(`colleague-4`,`rowan`,.9,2.6,[[-5.1,3],[.9,-3]])]}}(),l4,u4,d4,f4=new AbortController,p4=(e,t,n,r={})=>e.addEventListener(t,n,{...r,signal:f4.signal}),m4={yaw:0,pitch:Math.atan2(10.35,14.35),distance:Math.hypot(10.35,14.35)},h4=!1,g4=0,_4=0,v4=!1;function y4(e,t,n,r,i={}){return{id:e,shape:`box`,position:t,scale:n,color:r,roughness:.75,...i}}var b4=[y4(`floor`,[0,-.09,0],[13.2,.18,9.1],9018021,{receiveShadow:!0}),y4(`back-wall`,[0,1.65,-4.55],[13.2,3.3,.16],0xe1e5e2),y4(`left-wall`,[-6.6,1.65,0],[.16,3.3,9.1],0xcbd5d5),y4(`right-wall`,[6.6,1.65,0],[.16,3.3,9.1],0xcbd5d5),y4(`window-left`,[-3.6,2.05,-4.43],[3.3,1.55,.08],7973569,{metalness:.05}),y4(`window-right`,[2.2,2.05,-4.43],[3.3,1.55,.08],7973569,{metalness:.05}),y4(`window-frame-left`,[-3.6,2.05,-4.36],[.07,1.6,.08],0xeaf4f2),y4(`window-frame-right`,[2.2,2.05,-4.36],[.07,1.6,.08],0xeaf4f2),y4(`door`,[5.1,1.2,-4.42],[1.15,2.4,.1],7957080),y4(`printer-cabinet`,[-5.25,.48,-3.55],[1,.96,.6],5926267),y4(`printer`,[-5.25,1.04,-3.55],[.76,.3,.48],0xe0e5e3),y4(`printer-output`,[-5.25,1.18,-3.34],[.54,.04,.22],0xf7faf6),y4(`plant-pot`,[5.75,.24,-3.7],[.44,.48,.44],9993576),{id:`plant`,shape:`sphere`,position:[5.75,.86,-3.7],scale:[.9,1.1,.9],color:5407581}];for(let[e,t]of S2.entries()){let{x:n,z:r}=t,i=`desk-${e}`;b4.push(y4(`${i}-top`,[n,.78,r],[1.9,.1,.96],0xc4a17e),y4(`${i}-leg-left`,[n-.82,.38,r],[.1,.76,.8],5595499),y4(`${i}-leg-right`,[n+.82,.38,r],[.1,.76,.8],5595499),y4(`${i}-monitor`,[n,1.14,r-.27],[.74,.44,.08],2636621),y4(`${i}-screen`,[n,1.14,r-.22],[.64,.34,.02],e%2?9095105:8696529),y4(`${i}-stand`,[n,.91,r-.27],[.08,.2,.08],4543583),y4(`${i}-keyboard`,[n,.86,r+.18],[.66,.04,.2],0xdde3df),y4(`${i}-phone`,[n+.67,.87,r+.04],[.22,.1,.26],3621969),y4(`${i}-chair-seat`,[n,.46,r+1.02],[.55,.12,.55],4479337),y4(`${i}-chair-back`,[n,.8,r+1.26],[.55,.65,.09],4479337),y4(`${i}-chair-base`,[n,.23,r+1.02],[.09,.46,.09],3358280))}function x4(e,t,n){return{id:n,asset:t,position:[e.x,e.y??0,e.z],rotation:[0,e.heading,0],colors:{top:{player:0xd7a957,"colleague-1":6520222,"colleague-2":0x9d6c70,"colleague-3":7180919,"colleague-4":9271966}[n]},...n===`player`?c4.playerMotion:e.motion}}function S4(){let e=Math.cos(m4.pitch)*m4.distance;return{camera:{kind:`perspective`,position:[Math.sin(m4.yaw)*e,.35+Math.sin(m4.pitch)*m4.distance,-.15+Math.cos(m4.yaw)*e],target:[0,.35,-.15],fov:.72},background:2107958,ambient:1,sun:{position:[3.3,8,4],intensity:2,shadows:n4.shadows},nodes:[...b4,{id:`player-marker`,shape:`sphere`,position:[c4.player.x,c4.player.y+2.05,c4.player.z],scale:[.18,.18,.18],color:0xffd26a,castShadow:!1}],actors:[x4(c4.player,`rowan`,`player`),...c4.people.map(e=>x4(e,e.asset,e.id))]}}function C4(){let e=i4.getBoundingClientRect();l4.resize(e.width,e.height,Math.min(devicePixelRatio||1,2)*n4.scale)}var w4=`Welcome to the office. Tap the gold square on the monitor to score.`,T4={dialogue:0,score:0,muted:!1,target:12,menuTime:0},E4=(e,t,n,r,i,a=1)=>({x:e,y:t,width:n,height:r,color:i,opacity:a}),e3=(e,t,n,r,i,a=0xffffff)=>({x:e,y:t,width:n,height:r,text:i,color:a,font:`bold 24px sans-serif`}),t3=e=>({width:960,height:640,items:e}),n3=new URLSearchParams(location.search).has(`flat`),r3=[],i3,a3=window.speechSynthesis;function o3(){!a3||T4.muted||document.hidden||(i3=new SpeechSynthesisUtterance(w4),i3.lang=`en-US`,a3.speak(i3))}function s3(){i3&&a3.cancel(),i3=void 0}function c3(){s4.clear(),v4=h4=!1}function l3(){return{node:`desk-0-screen`,width:160,height:80,items:[E4(0,0,160,80,1122617),E4(0,65,160,2,5167802),E4(T4.target,30,30,30,0xffc443),e3(4,3,80,20,`Hits `+T4.score)]}}function u3(){let e=T4.dialogue%2.3<.12;return t3([E4(66,478,828,132,793901,.97),E4(66,478,6,132,6676166),E4(88,494,100,100,4948624),E4(106,507,64,66,0xf0b888),E4(102,502,72,18,3483194),E4(102,514,12,30,3483194),E4(121,535,6,e?2:8,3483194),E4(151,535,6,e?2:8,3483194),E4(132,556,14,T4.dialogue<4&&Math.sin(T4.dialogue*20)>0?8:3,9977673),E4(106,574,64,20,0xedd052),e3(210,496,80,22,`Rowan`,6676166),e3(210,530,655,24,w4),e3(210,568,254,18,`Enter to close   /   Esc to pause`,0xb6cddd)])}function d3(e){let t=.82+.15*Math.sin(T4.menuTime*4);return t3([E4(0,0,960,640,463390,.64),E4(302,196,356,248,1387326),e3(350,218,260,42,e?`Settings`:`Paused`),E4(334,282,292,54,2455144,t),e3(365,296,230,25,e?T4.muted?`Voice off  /  Enter`:`Voice on  /  Enter`:`Settings  /  Enter`),E4(334,350,292,54,3230816),e3(377,364,206,25,e?`Back  /  Esc`:`Resume  /  Esc`)])}var f3=class extends Ce{onReady(){this.Input.bindAction(`left`,[`ArrowLeft`,`a`,`A`,{gamepadButton:14}]),this.Input.bindAction(`right`,[`ArrowRight`,`d`,`D`,{gamepadButton:15}]),this.Input.bindAction(`up`,[`ArrowUp`,`w`,`W`,{gamepadButton:12}]),this.Input.bindAction(`down`,[`ArrowDown`,`s`,`S`,{gamepadButton:13}]);let e=this.Scenes,t=(t,n,r)=>{let i=new ht(this.Logger,{id:t});return i.onUpdate=(e,t)=>n?.(t),i.onDraw=()=>{r&&r3.push(r())},e.add(i),i};t(`office`,e=>{let t=Object.fromEntries([`left`,`right`,`up`,`down`].map(e=>[e,s4.has(e)||this.Input.isActionPressed(e)]));n3?c4.time+=e:t4(c4,e,{...t,run:s4.has(`run`),jump:v4,cameraYaw:m4.yaw}),v4=!1,T4.target=5+Math.floor(c4.time*35%120)}),t(`hud`,null,()=>t3([E4(20,20,220,44,1057841,.9),e3(36,31,188,22,`Talk   /   Enter`,0x99f7dc),E4(766,20,174,44,1057841,.9),e3(782,31,142,22,`Pause   /   Esc`)]));let n=t(`dialogue`,e=>T4.dialogue+=e,u3);n.onEnter=()=>{T4.dialogue=0,o3()},n.onExit=s3;for(let e of[`pause`,`settings`])t(e,e=>T4.menuTime+=e,()=>d3(e===`settings`));e.switchTo(`office`,this),e.setLayer(`office`,{worldId:`room`,onSuspend:c3});let r=t=>e.pushLayer(t,{modal:!0,pauseBelow:!0,onInput:i,onSuspend:()=>{t===`dialogue`&&i3&&a3.pause()},onResume:()=>{t===`dialogue`&&i3&&!document.hidden&&a3.resume()}}),i=t=>{if(t.repeat)return!1;let n=e.LayerIds.at(-1),i=t.type===`keydown`?t.key:t.type===`gamepad`?{0:`Enter`,1:`Escape`,9:`Escape`}[t.button]:null;if(t.type===`touchstart`||t.type===`mousedown`&&t.button===0){let e=t.changedTouches?.[0]??t,{x:r,y:a}=this.Viewport.clientToLogical(e.clientX,e.clientY);if(n===`hud`){if(a>=20&&a<=64&&r>=766&&r<=940)i=`Escape`;else if(a>=20&&a<=64&&r>=20&&r<=240)i=`Enter`;else{let e=n3?{x:(r-320)/2,y:(a-240)/2}:l4.pickScreen(r/960,a/640);e&&e.x>=T4.target&&e.x<T4.target+30&&e.y>=30&&e.y<60&&T4.score++}}else n===`dialogue`&&a>478?i=`Enter`:r>=334&&r<=626&&(a>=282&&a<=336&&(i=`Enter`),a>=350&&a<=404&&(i=`Escape`))}if(i===`Escape`)n===`hud`||n===`dialogue`?r(`pause`):e.popLayer();else if(i===`Enter`)n===`hud`?r(`dialogue`):n===`dialogue`?e.popLayer():n===`pause`?r(`settings`):(T4.muted=!T4.muted,T4.muted&&s3());else return!1;return a4.focus(),!0};e.pushLayer(`hud`,{onInput:i,capture:!1})}onDraw(e){if(r3=[],this.Scenes.draw(this,e),n3){let e=l3().items.map(e=>({...e,x:320+e.x*2,y:240+e.y*2,width:e.width*2,height:e.height*2}));return l4.render2D(t3([...e,...r3.flatMap(e=>e.items)]),2110795)}return l4.render({...S4(),screens:[l3()],overlays:r3})}onDisengaged(){this.Scenes.disposeLayers(),c3(),g3()}},p3=new s({target:a4.parentElement}),m3=new URLSearchParams(location.search).has(`test`),h3=[];function g3(){p3.dispose(),f4.abort(),d4?.disconnect(),r4?.(),l4?.dispose()}p4(window,`pagehide`,()=>u4?u4.unmount():g3(),{once:!0});function _3(){try{(d4=new ResizeObserver(C4)).observe(i4),(u4=new f3({name:`Maverick Office`,autoResumeOnFocus:!0,viewport:{renderer:`external`,width:960,height:640,dpr:1,bgColor:`transparent`,showFocusIndicator:!1}})).mount(a4),r4=e({canvas:a4,key:`office`,settings:[`scale`,`shadows`,`brightness`],onChange(e){n4=e,C4()}}),o4.textContent=n3?`Tap the gold square to score. Enter opens dialogue and Escape pauses.`:`Click the office to focus. Move the character under the gold marker with WASD or arrows; hold Shift to run, press Space to jump. Scroll to zoom and drag with the right mouse button to rotate.`;for(let e of document.querySelectorAll(`[data-direction]`)){let t=e.dataset.direction,n=()=>s4.delete(t);p4(e,`pointerdown`,n=>{n.preventDefault(),u4.Scenes.HasModal||(e.setPointerCapture(n.pointerId),s4.add(t))}),p4(e,`pointerup`,n),p4(e,`pointercancel`,n),p4(e,`lostpointercapture`,n),p4(e,`keydown`,e=>{u4.Scenes.HasModal||e.key!==` `&&e.key!==`Enter`||(e.preventDefault(),s4.add(t))}),p4(e,`keyup`,e=>{(e.key===` `||e.key===`Enter`)&&(e.preventDefault(),n())}),p4(e,`blur`,n)}p4(a4,`keydown`,e=>{u4.Scenes.HasModal||e.repeat||([`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,` `].includes(e.key)&&e.preventDefault(),e.key===`Shift`&&s4.add(`run`),e.code===`Space`&&!e.repeat&&(v4=!0))}),p4(a4,`keyup`,e=>{e.key===`Shift`&&s4.delete(`run`)}),p4(a4,`blur`,()=>{s4.delete(`run`),h4=v4=!1}),p4(a4,`contextmenu`,e=>e.preventDefault()),p4(a4,`pointerdown`,e=>{u4.Scenes.HasModal||e.button!==2||(e.preventDefault(),a4.focus(),h4=!0,g4=e.clientX,_4=e.clientY,a4.setPointerCapture(e.pointerId))}),p4(a4,`pointermove`,e=>{h4&&(m4.yaw-=(e.clientX-g4)*.008,m4.pitch=Math.max(.18,Math.min(1.35,m4.pitch+(e.clientY-_4)*.008)),g4=e.clientX,_4=e.clientY)});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])p4(a4,e,()=>{h4=!1});p4(a4,`wheel`,e=>{e.preventDefault(),u4.Scenes.HasModal||(m4.distance=Math.max(5,Math.min(27,m4.distance*Math.exp(e.deltaY*.001))))},{passive:!1}),p4(document,`visibilitychange`,()=>{i3&&(document.hidden?a3.pause():u4.Scenes.LayerIds.at(-1)===`dialogue`&&a3.resume())}),m3&&(window.__officeTest={world:c4,game:u4,viewport:l4,camera:m4,frame:S4,state:T4,phases:h3,activated:performance.now()})}catch(e){g3(),o4.textContent=e.message}}p3.subscribe(({phase:e})=>{m3&&h3.push(e),e===`active`&&!u4&&_3()}),p3.run(`boot`,e=>{l4??=y2(i4,{studio:!0}),o4.textContent=`Loading Avatarium characters...`;for(let t of n3?[]:[`rowan`,`amara`])e.task(t,(e,n)=>cn(l4,t,`./${t}.glb`,{signal:e,progress:n,clips:t===`rowan`?[`idle`,`walk`,`run`,`jump`]:[`idle`,`walk`]}),!1,e=>e.release())},async()=>{C4(),ln(l4,n3?t3(l3().items):{...S4(),screens:[l3()]})}).ready.catch(e=>{f4.signal.aborted||(o4.textContent=e.message)});export{vn as $,_l as A,to as B,hd as C,ou as D,vu as E,hs as F,_a as G,Ca as H,wo as I,En as J,U as K,yo as L,Cc as M,Y as N,Sl as O,Cs as P,yn as Q,vo as R,_d as S,sd as T,G as U,K as V,Sa as W,Ci as X,Si as Y,_n as Z,hf as _,cm as a,ur as at,tf as b,nm as c,Sp as d,oa as et,bp as f,Cf as g,ep as h,um as i,hn as it,X as j,vl as k,Tp as l,ap as m,Tm as n,mn as nt,sm as o,dn as ot,pp as p,fn as q,Sm as r,gn as rt,rm as s,aa as st,oh as t,pn as tt,wp as u,of as v,pd as w,ef as x,nf as y,J as z};