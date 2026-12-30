import type { LoadingOptions, LoadingSnapshot } from './Loading'

// A small bundled mark keeps the presenter usable while offline.
// Keep the declaration recognizable to existing offline game packagers.
var mark = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAACIZSURBVHhe7Zt3XBbXtvf303novfdeBaQjvQsIUkR6ERCQIh0pGrFiw4IlGmONxt67sZeoiSb2HpWgRpNojMa6fjPvB2/u5ybknHvOPZ97zvt+zpvvf8+evWfWb81+1sxeew1jf/Inf/Inf/J/DX3GmAtjzI8x5s8Y688Ys2SMKfbt+O+GkrGR8Wc+voHPo2IS+MSUoXzCkHQ+fGA87+0X8NrK0uZbdXWV3L6D/p2o8fYZwF+5dpu/dutb/mb3d/ztnsfc+Rv3+K+v3uHHT5rOy2TSJ2pqahp9B/47oCQUCrtHtY3n73z/DCe/vo5TF27i9MVbOHjqAnYd+ZK27TsBZxd3XioVj+o7+O9A0LfhX4UKY2wIY8yk74HfIhYLq0zNrfgDR8/gzNW7OHDmEg6dvojDZy5i58HPsWbHIdp95EuMqKznRULRQ8aYrO85foM2YyyFMabV98C/mnATE7NrxcOreF//0MeMsaq+HRhj/RhjExhjT3Lyi3DxRjcdOXcVpy7ewukLN3Gk1wEHPseGXYdp2dpdNGveUujpGfKMsfW/Bsi+pOvqGd9LG5rH21jb3RMxlti3w78EBQWFejd3L75kRAM/cXIXrd+wgy8aXsGrqGkcYYx5iUSiaMbYXgNDU4oaGM8XlYzgd+w5RKfO36Azl27Rlds9uPPtI3zT/ZBOf32Ftuw7RtPnLqOJU+ehuLic/ANDeVsHF15RRfUoY2ywhoaSs0Ao2eLW35dfvnIdv//QaYyfPIt3cfXgpVLpmL72/VNRU1NbEBQcxZdVtfBpOWWIS8lFfctEOvb5Ocycs4DX1zfkTIzN+PqGVv6Lcxf4G3fv05HPv6I9h87QmUt3cKP7Me4/ekLfP/6RvuvpoatXbtChY2do8apt1DRmGuUOq6Sc/DKqbRrLDSuu5G1tnXgFuTKlpmbzJ06e406c/gqzFizD5M65aP5gMu83IIRXVlJe0tfOfwYiNTX11UPTc/kJHbO4IdmlGJiYhfiUPAzNLUfjuFk4cuo8rVu/jd+0fS/37aOn9Pz1Ozx/+RqHj5+hrplzaGJLG40vzKPFRRG0oyaADrWGYnu5P81JD6W27AyqLS1DcWEZFQyvoRHVLTRp+nzqmr+S65g6lz/95UXs2nuUFiz5FOOmz0dJTQuyS2tQ3TqBC4uI5dXV1Nf2hpu+Rv9vIdHT01+VOjSHnzh1LkZUN6O4oh5puaUYmjcCg1JzUVTRhNmLPsXmPcdx7NwVXLz1LY6eOotRraPh4+WNfrrqNMmV0cUPGD3fpU3ctRHEdS8g7rQ7PV3N6IsRDHnmAjhaWJB/2EAU14/F3KUbaPueIzhx+jy27jyEroWrqH3KPBSPbEHm8GoMyizC0PxSFJbVwdc/hLfQVvoy01ayr8BeeCTXTrh/iL1wW4CR6GNrZWGTiLFBfytY/1XkcunIgAFBfMuYycgrHknlta2ITUxFamoOsoZVI2t4DRWVN1Hr+Fn4+JPt2Lb3CJVWVkPH0BRiBRWYmlhgsI87pkYZYcMwHdpa5UwHJkfRoZkJ2FbjhU+Hm9HKdC3UBdnC2cEZqjrGkOoYwz0mmeZ8spmOn7qApZ9sRsesxShvmoCE/Cp4x+Uiq7CS/AaEUHxKDuXmlVKoiy2fYy3kO/2F/J4EEX9nmJD/sUrAX60U8ltyRHx7qPDnZCPB7r76/iYymSzf2NCITxuag7TsQmQNK4O9swc+238Mn65YTRERCTQ4oxSVjZPRNnYqnPt5kERBiQyMzMjBw4/sfYLIxtmNLO2dyM4njEILy6l6wQJM2bABSS1t5J+cTlaegTBxcIOlmy8cfUJg5uIDqZ4FBEb2lNU8EQtXbkRZ42T4Dq2EZWgelm8/Rrev3iB7GycKi0mimPAYzlhD5S1joiGMiZLM5IKp4brCa/P9RfybKgFxY4XEzxbxz+fLep8y/2OUlJVUetzdvfjMvBIKjoiFo7MHXbt+lziOo01rNyM0LA7BkQnQ1jEkDU1dsu/nSQ4e/qRr7UiKFg6kEBRL2q1TyXbvCfK9+wjNbzksIg5Jz17B7osrUJ27ipRyayB1DSQ1U3tYuAXAzi8KOhZOYEpacIjLgHvBeLjnd+Dg6asgcHT2i/Pk4tSfPH0CycvVjVdTlB7vY7dMJhJMaHAQcNQsBDoE4D4SoE+fvw+ZTDZFX0+Pj4xOgI1DP0pIGEpHT1+kM19dx8s3HC5dvoHIsHBiTEJmNs6wdHCDqp4JZM6+pJhSQvL6yaRS0w7lYRWkkVlEhmkF0M8ohMaQfCgOLYC0uB6yigkky20mqf9gkps7k5a5I3Rd/CEzciCmYE3RzR/izpNf8I7rvd5NLF25iZKTM8ncxIwsDA14FSV5dV+7GWNxlY5C7u00EdcrHhvYP+YAxpipXK7wwtLaltczNKOGxg9o0brd6FiwGg+++xEPfvgF3z99gTFjxkNVXRdKKprQdfKCVvRQUgqJI7GdC0n0zUhiYEliM0eSuPiT1D8aYkdvkpg7QWxoDaGRLYncgkghPIs0glJJbOFKTN2KmHMSjf70MDiOw9s3b/GOOCxbuRHN7Z0oLakmbSVFXltV+bVMJjP/jb36TjI2u8NfQD91iDhuvZhwVAF0We8fdoC1hqbmC//AEE5X14A65yympo55KGuehkMnv8aLV+/w/dOXvX8J7Nm1G45OrqSgbQZlcwdItQwhMbAimZ0HFL0jSR6WTIqpw0m9rBkKqUWQhAwmifMAkli7k1DPgoT6NiRxCCBmPAA6A6ux+XLP+/Ny9O69E+7e60F10yRUj5qE1rYOmBmZcoZ6+u9kMlGkHmNKMYbCDyYHCR53Nwl5fq2I5zZKQPuUQJ9rALes/jEHyGSytSHh0fyA4HCyt3ehj5ZvQEXrVDRMnIfOj9fjwXc/AODw9u1/GNl9r5tSh2SBCVUhNHaAzGkAZAEJpJRfR8q140i5fSbpL1lLKpMWkGL9BFLMrSFJYBKJ7PyJ6TsRU3TGgKoPcfa7X/DTk5/R3fMYPz9/BdA7fLJ6I6pHTUZ5/ThMmfYh+rt5w9bOiVdXVz9kJmeD0y2Er5dECfgD6UL+boWQo8kC0BwGWstAX4n+IQe4GJmYcelZhZyugQlSkzJo5fo9aJw0D+NnLcGcpRuwff8JPH78BK9fv8ODR0/f/yV+eslh+pyPILPxB+sfS5LEYhJlVJOoop1knctJe/0+Ek5ZDHHFOJIUNJAsu56Yawwx2wQqXbAPPc9e4cKl2zhx9jou3XyAnodPsHPnfkzt/BCjJ3ehrm0qOmYuRkJ8MlnZOMDZzp5XELKMXxdpAQYiNmOovvCXB3UCjlvNQPuE4M4o/88dIJVKP/EfEMoPjE8lJWV1TJk0HR+v2YHJc1ega+kGLF+/B1v2HsPxM5fom7sP8OjH57jR8xTX7z/DG46j3lWfS1wRWFAesdYuUt53mjy6H6P4+Rty6/mBFHefJFY9hVhEIWkOrMT8/efx47Ofcfv2PRz74irOXbuPG9/04OChY7Rw8WrMnrcMU2YvRtvE2Rg/dT7qymtIR0eXgry9eV0V+bnf2j5YT/Dg6VQhz+0VgDsjxs+TJfTb438PnsrKyq+ioxM4Z1cvMjc2w/bt+zB/2QZ0LVmHpet2Yeve4zjy+Xm63f2IuhYswZQZC/D46Ut8++QNbj96gRcchx+ev0bx9NXExq0g2ZnrZHqthwbceUw2V7tJ5dwtYnM3U//SKdh65Dy+OHsRR06ew6Wrt/Hto2f46usrKMzOp7179mHf/iNYuXoz5n/0CaZ0LkLHrI/x8dwFsDPUo0BPTziZGfU+55N6DTdnwsq9GQKeO8jAXZLQLwtF/GQb9ne9BxgwxgqNLax3+YVE/BIZE89HRsaTgaEJxQ/wo88Pn8S6rfuxav0ubNtzFMdPncfVG910t/s+JaemITEpG2PHTkP3wx/x0xsOd394hUcv8T42rNh/jrSWHKLgH37BxxxH+a/ektrhC5SyYDtt2HIAy1ZuwZJV27B++0FcvtWDL09/gbTYQeRq44B1a9ah+85dHD5wGJs3bcfijz55/zTYveoTinEyIxdrS4r2duNcrYxf2SlLd8/0Yz9xOwXg7qoRv0HGT3MTfO+hwn43Q/6Aqqp6mY9/4E/Dqhv4urEdfGPbRD49Zzh5ePtDS1OL2ouyadnsebR7zyEcPX4WJ059javXvsHrN++wfu16cnHpj5EjapGbOQx11a04f/EGfn73H07o/ukNiONw7eFThO+7DOvbP5DFubvUvPEg5s9fgaaxMzFhxkfonLcKh06ex+4t25E9MAYZEZEU5+eH3KxcvH7+DDcuXsDJw0exa8tu2rtjH+a1NWF08gB4GGlQdlB/ak0I5FcNlPJvNynw3I9+xG3V5hZ6C17KGfMM0Gc1fTX/DnV1rdN5xeX8sLIaRMYkwss3GD4DwsjNw5cstNXooxFJtLJrIU2ZOJ1OHj+Db3se4enTn8BxQGn+MDg69sPohmaMq2+h8txCVBVW4PiRU3hBHLqfvMbN71/i6RsOz1+8RtuJa2hYtA5N1W3IL21EWW07qlunY+O2g9iwZAmKYqOoPGEgdRYPRW50IOysHOjG5Yt4+fMT3LtxHRdPn8HM0a2YUV2KPU3RFGKiQMP7G9HeREbcIWPi3haA22HCfezDYCgUpvXqC9CV9AbJv4qinoFBd2j0IN4nIJyCwgdSQHAEfP2D4dDPk4Lt9WhFSSx9sf8ArflkI61YsoauXLn5fmqf/+IMRXp7QV9Xj3R19NA5bjwWTZ6E1opKtIyoxq4N2/Dkl3e4++QNrj98ge/fcPTkwUPkZRYhZWghsvIrkFvWjOWrtuKTmdNRGR+BDzKTaEtLIdUkeEJTRZmsrexp6qTJ798Jnj1+QLsWz8OcplocWLGILo4JpFp7Rsdz2Dvu6zDiMBZYb0Lb4xS4EMP3kd+xr9i/hJWlheWrQYlpfEBwRG9mhgKCwigwMAROTm40Kt6O9jRl0J5PVtHFr67Qxcs36cbNOwDeYWprMyK8PUlNVYMYE5KWnhE6RrfRptnTaX5bC2Y0NGLT8tX4/skL9DwjdD99R9dv3aPUIXlISMp6n1P4cOEKrJw4GqPT4jCnYAiOTSnDqOxgCIUCkogk5O/hSYnhEfT9/XvoOX+MPt+6Gmf3bcG13cvx3ThnfD+REfddPXGvptLLxVpYHCTHYFcruJrq8CpSNrCv2L+Et7WlFT8oMZkLCougoNAICg+PRHhoONyszLG+2InOzmzC9DHjseLDZfRDzwM8uHcPJw4cQFZcDDy8AomJZCSSqxITKZJM04TGjx5NX66eT1tmjMWy9iZsXjAXD3se4Nk7jm7dvU8JSZkUm5xPH85egBUt1ejMTcK6kVm4MK8C9blhYCIpCRVUiIkVKMDVCSHubrR77XJwrx7g5bNu/HjhEB7ODAY2WYF7MxXctyXoaWKYE6BGQz0sKdbbFW5WJrxcypL7iv1LhDjYWPI56alIiIulmOhoxEZGICooGCluhngwL4bOzGnD6MqRVFZSg/axHVi2eCW6pnTSoIgYMrd1JSZRJomaLkm0TIgp6xFTNkJjfR16dn2Es4vHYu+cMdj94Qw8+OYW3b3/mFIzh2NR52ysaanEshEZODCmAN+urKeqrDBiIjkJNAxJomUEJlclNytjSh7gjdktlbh5ZDt69i3Gq1UBoDNR4J63gvZ50MEUhtr+ukhyt6RYDwfE+3v13jxeKnqfSf6bhLnamvPjS4agJHkg5SdEUs6gSCT6e2FiohW4/Y20fnQ1cpKSkZVThPT8coxsbEddVQNioxOhoW1ITFmHpHrmJDbvD+GAHLB+0WBKxqisrsGb00vo8faJdHHVRDqxbBrdPneC1i9ciOV1JVhfPwxfdpbj0ZYWFKdHEVPQJOYcQiIbH5Ia20CqqUsm2ipUEtKPJmTF4dasLHq20hbc/Qxwd9LArTKm0+lqlGiihIFuloh0d6SA/q4YFB6GfrbWvQ5I6Cv2D4jFLMjJ0phfVBvDrW4eSF0lkdQ2NAqZnvbYWe8G7ngHJhTlIzk+kZJTMhE/OB3VtW3IKRwJz6BYEihqkEjbjGSmjiS28YMweyrkB+4Q6xdJTMuasmtb8Pb6Rrw7M52+OziXvvtyJw4umIxNY0bg8oI6+nH3GBSkRIApaJGkoIUkXTshsAmEzNqVNA2NoCFXxJhgI5xr1AX3pSe47xPB7XJD93hr7GhIoqVDfSjaUpU87G0oyNsHoUEhNDAkmLc0MuDFYrHnrzIV+sj+L9TUmIaWqtIJKz01PjvAmJ9T6EorqoJRN8CcvlkYSD1bxlNJUhJSEpIoZfAQJCUMQWNNCyLTS0i/nx8JlLRIYmBNEs9IEnomEotqg8t9QLljDTETN2KGLoipasXz706D69mH199+gS/XzMWdDR347sAsDEkIB9M0BLMOJb1j35Dyh1tJ5BJGOl4DyNlID6N8hHi0XAvcIxdwp5zxdLY1dpX6oWVILKoz0mhTbT5lOOuSnYUl+Tg7c44WZry2uuobZWXFWb/ZbMnpI/sPiMViYbmKRHxbV0mBXIzVqdpPk17tzaADM5upYFAssgcnI3twKsqz8tBc20zeAzNIzdACInV9iE2dIIvJIcW6GcS8R8J483XE3HkGFtdAAhsfYibu8B/xAT18cg/c20f46dw2XDuxlgIGxZNA14SYUzApV80lk+5fiKWPJO2AOKoaFo5zHWrgbhmD+9oYl5sVsSnXGZ15yagYHIOixHhU5ebRrglNNDXaFiYaqtBQlJGyTLxWSSLp3Zz5TwRS2e/XCv8dmnKx4I6VioybnGBC3MlazBtZjOLEOJSnpaIiLQ1zmurRWFYG5wHRJFZUh0TDABJzZ0gDkiEbs5wE4eUQ5CyksIdvYLL9LLGIMmLOgcQcgmBXOR0Pfn6By5fOwiwlD8zcmQTeMSTO+4Csb78kwdz15B/ihZ3jTcBdMQN30ww3Jiij3k2ANCcDpIX4ojItBbnx8RiWkoLKzCxsnDgWu8uC4Kwj5+UySe+OVF9iAkLi/661gKqNmnB7oqkYxhJGKxoD6O2BiZgyLBN1GckYk5+BScOysWFKO0amp8DRqR8J5aok1dDvzeyQ0MoTwrgiCJLLwLzSIBuzAW6vONgcvU6CtGZi/ilgflmwmrEVxvUzwXxiweILiY2aQ3ZXniBm5w7Ma7UH95kquMuauDtfHeMGSOCtLoa6RExeViYU4uuFEfn5KEgdgorMTLTk52Hd5PG4OzODS7aX94oM7iuKCaR75y/d+DcdoOulIzw120/Me+uIeTNFMV1bMxT3t07CtII0TCzMwNyKfGxuq8TuznZUxoXCTF+XFFS1SUnXhCTaxpAY2ULkGgzRpCUQD2sHC8iHuHoB3K59R+Y9P5P93nOk0rkKbNqnYDNXQenjLdA8ep3CLl2k5QdG4vkOxfdL13vrHNCZaoYgEw2YaqpBW12F1JXkZGliAg9Pn/ezr214McYWF6Kzogybpo3D008bMT1ah5cwVtBHl5utZxj37Je3/60DNPx1heeODxLw2VYingnEW5OcNJ+/u9jAfbW0DXNKs7CopghbWobT420z8NnUWlSEe0BZUQmq2oakbWYPRS0DkutbkMzKhaRxhZCuOkaivAZi/ROJpTRBad1RDHz4hIpfAxNecKh6yiHj5nlsPl4J7rgmuMMMtyZL0Vg7EI7FNdC3ticzA20y1FInDV19qGhoUe+izMfLnybU1WLdpHZ0VY/AitZaHOgai2cH5uN4oztvp8jW/FaYQKS8rGPZNv7i/Ud/NSEi6acmOHolR8B3+Qp5kUA0vTcX0JJoAe7xHO7zrmasrMvHgY5qurVxFj6eUI+JGaHIC7AhoViBNHUMyMjBA9qWztTrBGUzO1Kx6UfKcdmkMH4JiTtWQDi4hFjCCGIN80i2bA9qD6/FnkNDgANK4HYwnJ2kjNLBLtCrHguVlpnQ8/SHmpEZqekZkpq2HnRMbaCmbUAKCnIaFBqJ1OgYzG8fjcPzptD+aaNwfuUEPP9yHX5cm84PspZ09+7p9ApTZMxAzcrjRUDnRl6UNekvzwAjqeCjU3lC/kGhgLdTEl3pbdNkrHp9ewzPfb+Gzs2tp6urxtHZT2dQXX4mBTg5kJ2RAWmrqpCKsur7vQB9czuy8Y8hXTt3UtU2IF0bR6hZOpCCfxxJmmeTxoqD5LHkU6qYkEqnV1iA28aAtQwbx9th0JAoaKWVQ9w6D/IJc6AaMhCqxpakom9Cihq60HXsDwM7N9LQ1icFuRJpqavD1swMHo7OmFJTiju7FuGHA/Px/OIucBfGcQ0Rmr1CvXt1aCkoj1JIqOJZ5gc8c4r8owNEjKXODhXyXKeQa+8v6O0Q29vupCDcenH7JJ778TCeHF9MG2aNoaGhgeRtY0FGWuoQCwUw1jckRxsHUtPUIW09Y7L1CYPX8CZYhkaTmpYBSXQsYWhiibQAE6yZ60c440DcYWVwR/rjzIlJGHrkMFS2fQ7Zwo2k0bGQ1HPKSM3GCRoOrlC26Qe5lglp+w+EWdhg6Jnbvb+GqpoWqatrQi6TwdrYCD4OdhiZmYhbB1eBe3ET3ItdWFXnzCv9WrOgoWl0VWbg9KNA0WC+mIn/UHegmGgouP1mioB/0yLgkwwEN35tl0RZa915+egM/+z+ZeqoKqKBLg7kYmpASjIJ5BIxtNVUoK+pgYSYeHJxdCMDfSOytLAjt5RCRJY2IDXcHV1ZctzpEoPbJwK3ToAjDcpUVZlAEau2ofDSfYSfukhWC1eQTkkNaQwIJ3UrR1IzsYaSliHk/YOhM30RzNtmQd8jEHq9M0LLkNx9AuHi4g4VJWXIpBJoq6rA08YcGcE+2L9yHjjuGS5vLuZd5GxnrxC5qqqnEmN6v5f9KxqMZaxJFfLcWgFejhbyyQaC99O/t3StPiWUnty+wNemJJKvtRkZqCqRkkRIplpqZKKlDjNdbZgZGsHVzpma8oZRrKsThvtoYUmOInV/qEHcNhG4LQq42KGOiREyBNsYQNfWDSp+0aQZkwqVtEKoRaeQhnsAqTu4k4qVI6kaWZCKvhmp9POHetMMOH1+iVyHV5GxrTtUDSzJ2ScYqbnDYWRsDhNj0978A9RVVUhdrgB7YwM+vr8T1k4Zh7d31/GDnVQfMcaUf6tXlDiyt3jjv/BRFq240y7iuZ0C4hYLuI0JQr4/Y6N7S16mFGXwozLSyFBDjSRCUW82laRCGTnoaFGgsRZiLLVQ6qNLs5PV6eokHeLW64Bbw8AtZXSjTURzEjWoOH4AuXoFkIaTL2m4+UHHzQsa9v2g7OYLlcgEqPmEoFe8qo0zadi7k5aTN2n7RJB+UjFpJBeRduBAMolKJ3XPUPINT8TocTPg6uYNB8d+sLVzIGsbe7I2MyUNJTmvIBLwptpqfIi1Cb95xihuYl7YH94HRCm1i3/7mwWoibc9nijkueMiwiEJcVsZrjUyflEY4yf7ySnZmNEgA0aZtkIqchFSW4iQNhVL6fZ0OV4ul4DbJAC3juHpbAF9VinDjhpflHqYkaOWBpmaWJGRuQ0Zu3uTVVwaOQyrhkvrFHKZv5zCNu9GycmvMWDjDvLqnEue1c1wyy2HbXgSabsHkoaLD9Ts+kPR0o2kTv40uLEdk2fOh/+AcDg4ucPL2x/e3n7k5eZGelqavW9+25UVFIIVJII5qgqS1z4Wxnx5pCtvoqU27neC+2IiFJZtShHx3D4Rx91SI+5bO+K+9eb4uyE8d9oW3Alj4j7XJ+6kHsefVOW5EzJwOxXweJEcR0bKMX2gIjIdNSjMwhCexoYIc+2HxqIiCguOeB+xdcxsyNTRlZydXeDh5we/9AIkdi1G+5mz+OzhQzSePkXDuuZQbM4weAdHwNbNG3q2/aBp5QKZoTW0nbwpo24MdUyfRxFRg+DlHwz/oDB4+wYgNCwSFsZGvFwmPdG7g/2fmpSlUnsFiWi2ua7GS3MD3UO/V/xHxL6qghUfDxLzD+Yo8O/2G/H81348fymWf3eiP//zFmP+zhx1/lCtIr9siPinEf2ElGihSsEWxrDSN4apoSlsrG3h7+qEKB83RAUGIiYihprqm2h4aQV5+AaSqakFRbvY0ihvTawcLMaydB3srnDBha5EbKvyxMfpeliRqoAyN0242TuQnpkNGTv1h+/gdORVN1NsUgY5uHhSeHQsogYmIDQyBkEh4YiMjoeLSz9eKhat7CvqPVKpja6upm/f5r+IJmNRCZqCaSMd2ZY2T7b3g/5sR5UtW5quwcbFSFieFmOejAlzNJSUuFAXW7i79CNPTy/yCwhCRGQUYuMGYVBiCpKHZGJwWjalDM2lhlHj0LVgKdXUjUJGfDwmRprStVYh/bRagncnY8Ddmgx8EYtXWxXQPY5hQrAuIgKCkZSaRZmFZRSZkEYurj7k5OpJvgEhCI+OQ2RMPCKi4xAdOwix8YlISEjm9XR1X77fB/lnoyQVr4gL8OUzh6QhMCTiv4wYnIL0zBykZ2Yjp6CYaupaqW1sB9onzED9qDGor29GS00TFkzowOopHTjYOQqXPirDo70NuLOmBmdnlWLN6GrMGtOG6mEFiB44CP29/OHu6UfB4bEUHhWPmLjB7+9+3KBkxCemUHxCMmJiB6G4qBQxEVG8TCLq7Gvv/zpqSrJ2WwtzPn1oJp+TV0wJg9OQlp6NrKx85BUUo7GpmSZP7KCggGAkD07hpk3rxIRJ01BeUYvU1Cxkp2ViVEUVutrHYHXXTNqxcjkWTu/EpKZGjCwsxJDUdMRHRiEmPAq9AsPCo+Ds7Ias7GFUMqKaklLTkZqWicysXKSlZ6GgsAQZQzN4W3NzXklJqa6vvf8UxELhB/q6unzy4BS+srKB8gvKkF9QRmPbJ9HU8eMpwMePV5TLealUxpubW/OREdF8ako6CgvLkJdXjJKiEpSXlKG6tBz1I+tQWlyGwmHFKCgoRkHRCGRk5lN4cATn5u7J6+rqvT+XlbUDX11Vg7Fj2ik3rxAFhcWoGllDQ9LSeQMDfV4sFrb1tfOfikQoTFdVVn4WFhbJt7aN4+bO/ZBam0bB2d6BV1JShkQiGi8UCjOkUukeuVzxrVyuyPdzdUN17SgML63EiPJqVFRUo7KqBmVlFRgxohLlFdUoGT6CtLW0eRUVFV5RUfGCglTaIJdJxsvlcjI0MORLh5dS1+wutLa0ISYqmtdQV30mFArT+9r3L0EiYc5SqeRof3d3flhuLm9ibNpbtnpaLP5Dja+9SCRYqq2lw1dX16NxVBtqahtQNbIW1SPrUFVVg5rqBoz9YDwNTU3nJGLJi9465N9WgIvFYn8FBdkpHW1dPjUllffy9OJlUumx3uXK7y/1r0cgFgtHyaTSM4oKCk2MMWHfDr+iLpPKfs7Jzudnz+rqjRWobxiFuvom1NU1YvTosZg1s4u8PH14sVi0vO/gXxEpKiq2yGSyM2KxsLnvwf/nEYkEi318fPltW3Zg3vyFmDt3ARZ8uBBdXfOwbNlydHbO5nS0dXrT172f0vz70ZuX19PT41OTkviS4hK+srySr64ayRcOK+KHpqXzAf4DeDUVldN9x/1boaysXCoUCrdKJNLTMonsskQiuyaVyr4SCsWfScXihbq66r0fU/1/Q2+Q+6dVd//Jn/zJn/w1/g8uJtfIUQhaDwAAAABJRU5ErkJggg=='

export class LoadingScreen {
  private root?: HTMLElement
  private parent?: HTMLElement
  private restorePosition = ''
  private timer?: ReturnType<typeof setTimeout>
  private frame?: number
  private visibleSince?: number
  private remaining = 0
  private release?: () => void
  private update?: () => void
  private current?: LoadingSnapshot
  private listening = false

  constructor(private options: LoadingOptions) {}

  private clock = () => {
    const now = performance.now()
    if (this.visibleSince !== undefined) this.remaining = Math.max(0, this.remaining - (now - this.visibleSince))
    this.visibleSince = document.hidden ? undefined : now
    clearTimeout(this.timer)
    if (!this.remaining) {
      this.update?.()
      this.release?.()
      this.release = undefined
      this.stopClock()
    } else if (!document.hidden) this.timer = setTimeout(this.clock, Math.ceil(this.remaining))
  }

  private stopClock() {
    if (this.listening) document.removeEventListener('visibilitychange', this.clock)
    this.listening = false
    if (this.frame !== undefined) cancelAnimationFrame(this.frame)
    this.frame = undefined
    this.visibleSince = undefined
    clearTimeout(this.timer)
  }

  start(boot: boolean, retry: () => void, back: () => void): Promise<void> {
    const parent = this.options.target
    if (!parent || typeof document === 'undefined') return Promise.resolve()
    this.parent = parent
    this.release?.()
    this.release = undefined
    if (!boot) clearTimeout(this.timer)
    const shell = parent.querySelector<HTMLElement>(':scope > [data-maverick-loading]')
    const started = Number(shell?.dataset.started)
    const original = shell?.querySelector('img')?.src || shell?.shadowRoot?.querySelector('img')?.src || mark
    if (!this.root) {
      this.restorePosition = parent.style.position
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
    }
    const root = this.root = shell || document.createElement('div')
    root.dataset.maverickLoading = ''
    if (!shell) parent.appendChild(root)
    root.style.cssText = 'position:absolute;inset:0;z-index:2147483646;overflow:hidden;display:grid;place-items:center;color:#edfaff;font:14px system-ui;text-align:center;pointer-events:auto'
    root.style.background = 'radial-gradient(ellipse,#162f42,#050811 70%)'
    if (this.options.background && CSS.supports('color',this.options.background)) {
      root.style.backgroundColor = this.options.background
      root.style.backgroundImage = 'none'
    }
    const accent = this.options.accent
    root.style.setProperty('--accent', accent && CSS.supports('color', accent) ? accent : '#29e5ff')
    const shadow = root.shadowRoot || root.attachShadow({mode:'open'})
    shadow.innerHTML = `<style>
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
    </style><section><img alt="Maverick"><strong hidden>MAVERICK</strong><p role="status"></p><aside><i></i></aside><span></span><div><button>Retry</button><button>Back</button></div></section>`
    const img = shadow.querySelector('img')!
    const text = shadow.querySelector('p')!
    const buttons = shadow.querySelectorAll('button')
    const controls = shadow.querySelector('div')!
    controls.hidden = true
    root.replaceChildren()
    buttons[0].onclick = retry
    buttons[1].onclick = back
    const lateLogo = () => {
      if (this.options.logo) {
        img.hidden = false
        shadow.querySelector('strong')!.hidden = true
        img.alt = this.options.logoAlt || 'Game logo'
        img.src = this.options.logo
      }
    }
    img.onerror = () => {
      if (img.src !== mark) { img.src = mark; img.alt = 'Maverick' }
      else { img.hidden = true; shadow.querySelector('strong')!.hidden = false }
    }
    img.src = original
    root.style.visibility = boot ? 'visible' : 'hidden'
    if (!boot) this.timer = setTimeout(() => { root.style.visibility = 'visible' }, 150)
    this.update = () => {
      if (!this.remaining && this.options.logo && img.getAttribute('src') === original) lateLogo()
      const state = this.current
      const failed = state?.phase === 'failed'
      controls.hidden = !failed
      buttons[1].hidden = boot || state?.error?.stage === 'commit'
      if (failed) {
        root.style.visibility = 'visible'
        buttons[0].textContent = state?.error?.stage === 'commit' ? 'Restart' : 'Retry'
      }
      text.textContent = failed ? 'Unable to load' : this.options.label || 'Loading'
      shadow.querySelector('aside')!.hidden = failed
      shadow.querySelector('span')!.textContent = failed ? state?.error?.assetId || 'Please try again' :
        state?.total && state.completed < state.total ? state.completed + ' / ' + state.total : state?.phase === 'preparing' ? 'Preparing' : ''
    }
    if (boot && !this.options.quickPlay && !this.remaining && !this.current) {
      this.remaining = 5000
      if (Number.isFinite(started) && started >= 0 && started <= performance.now() && !document.hidden) this.visibleSince = started
      this.frame = requestAnimationFrame(() => {
        this.listening = true
        document.addEventListener('visibilitychange', this.clock)
        this.clock()
      })
    }
    this.update()
    return this.remaining ? new Promise(resolve => { this.release = resolve }) : Promise.resolve()
  }

  attach(target:HTMLElement) { this.options.target = target }

  hide() {
    clearTimeout(this.timer)
    if (this.root) this.root.style.visibility = 'hidden'
  }

  show(state: LoadingSnapshot) { this.current = state; this.update?.() }

  close() {
    this.stopClock()
    this.release?.()
    this.release = undefined
    this.remaining = 0
    this.root?.remove()
    if (this.parent) this.parent.style.position = this.restorePosition
    this.root = this.parent = this.update = undefined
  }
}
